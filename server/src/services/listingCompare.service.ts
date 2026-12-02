import { z } from 'zod';
import { BEDROOM_VALUES, type BedroomValue } from '../schemas/evaluate.schema.js';
import { invalidInput, ok, type ServiceResult } from '../schemas/serviceResult.js';
import { parseHttpUrl } from '../utils/url.js';
import {
  isOnDomain,
  runApiRequest,
  type ListingMatch,
  type ListingSearchResult,
} from './listingSearch.service.js';

/** The listing is flagged when its rent is at least this fraction below the reference rent. */
export const RENT_GAP_THRESHOLD = 0.15;

/** Timeout for each Firecrawl scrape, in milliseconds. */
export const SCRAPE_TIMEOUT_MS = 15000;

/** Large listing sites whose copies are trusted when no copy has an MLS number. */
export const TRUSTED_PORTALS: readonly string[] = [
  'realtor.com',
  'redfin.com',
  'zillow.com',
  'trulia.com',
  'apartments.com',
  'zumper.com',
  'hotpads.com',
  'rent.com',
];

/** Email domains anyone can sign up for, so a shared domain proves nothing. */
export const FREE_EMAIL_DOMAINS: readonly string[] = [
  'gmail.com',
  'yahoo.com',
  'outlook.com',
  'hotmail.com',
  'icloud.com',
  'aol.com',
  'proton.me',
  'protonmail.com',
];

/** Firecrawl scrape endpoint. */
const FIRECRAWL_SCRAPE_URL = 'https://api.firecrawl.dev/v2/scrape';

/** Number of digits a phone number is compared on (a US number without the country code). */
const PHONE_DIGITS = 10;

/** Allowed difference when comparing the rent gap with the threshold, to absorb rounding. */
const GAP_EPSILON = 1e-9;

/** Whether a copy is offered for rent, sold, or something else. */
export const LISTING_TYPES = ['for_rent', 'for_sale', 'sold', 'off_market', 'unknown'] as const;
export type ListingType = (typeof LISTING_TYPES)[number];

/** How much a copy's source is trusted: MLS-backed, a large listing site, or an open site. */
export type CopyTrust = 'mls' | 'portal' | 'open';

/** Contact field that was compared. */
type ContactField = 'phone' | 'email';

/** Listing types whose rent and contact can be compared with a rental. */
const COMPARABLE_LISTING_TYPES: readonly ListingType[] = ['for_rent', 'unknown'];

/** Messages for results that could not reach a verdict. */
const SKIPPED_MESSAGES = {
  searchFailed: 'The search for copies of this listing on other sites failed.',
  noCopies: 'No copies of this listing were found on other sites.',
  unreadable: 'Copies of this listing were found, but none of them could be read.',
  onlyOpen: 'Copies were found only on sites anyone can post to, so they could not be trusted.',
  notComparable:
    'Copies on trusted sites could not be compared with this listing (a different unit, not ' +
    'for rent, or missing rent and contact details).',
} as const;

/** Listing being checked. */
export const ListingComparisonInputSchema = z.object({
  rent: z.number().positive().finite(),
  bedrooms: z.enum(BEDROOM_VALUES),
  phone: z.string().trim().nullish(),
  email: z.email().nullish(),
});

/** Error returned when checkListingCopies receives an invalid listing. */
export const INVALID_LISTING_COMPARISON_INPUT = 'Invalid listing comparison input';

/** Listing input accepted by checkListingCopies and compareListingCopies. */
export type ListingComparisonInput = z.input<typeof ListingComparisonInputSchema>;

/** A listing that has passed ListingComparisonInputSchema. */
export type ListingComparison = z.output<typeof ListingComparisonInputSchema>;

/**
 * Converts a scraped bedroom value ("2", 2, "Studio", "4 beds") to a BedroomValue.
 *
 * @param value Bedroom value returned by the scraper.
 * @return The matching BedroomValue, or null if it cannot be read.
 */
function toBedroomValue(value: unknown): BedroomValue | null {
  let text = '';
  if (typeof value === 'number') {
    text = String(value);
  } else if (typeof value === 'string') {
    text = value.trim().toLowerCase();
  }
  if (text.includes('studio')) {
    return 'studio';
  }
  if (text === 'room') {
    return 'room';
  }
  const count = Number.parseInt(text, 10);
  if (Number.isNaN(count) || count < 0) {
    return null;
  }
  if (count === 0) {
    return 'studio';
  }
  if (count >= 4) {
    return '4+';
  }
  return BEDROOM_VALUES.find((bedrooms) => bedrooms === String(count)) ?? null;
}

/** A scraped rent; anything that is not a positive number counts as missing. */
const ScrapedRentSchema = z
  .number()
  .positive()
  .finite()
  .nullish()
  .catch(null)
  .transform((rent) => rent ?? null);

/** A scraped text field; anything that is not a non-empty string counts as missing. */
const ScrapedTextSchema = z
  .string()
  .nullish()
  .catch(null)
  .transform((text) => text?.trim() || null);

/** Fields extracted from a copy's page. Fields the page does not show become null. */
const ScrapedListingSchema = z
  .object({
    rentMin: ScrapedRentSchema,
    rentMax: ScrapedRentSchema,
    bedrooms: z.unknown().optional().transform(toBedroomValue),
    phone: ScrapedTextSchema,
    email: ScrapedTextSchema,
    mlsNumber: ScrapedTextSchema,
    listingType: z.enum(LISTING_TYPES).catch('unknown'),
  })
  .transform(({ rentMin, rentMax, ...rest }) => {
    const rents = [rentMin, rentMax].filter((rent): rent is number => rent !== null);
    return {
      ...rest,
      rentMin: rents.length > 0 ? Math.min(...rents) : null,
      rentMax: rents.length > 0 ? Math.max(...rents) : null,
    };
  });

/** Fields extracted from a copy's page. */
export type ScrapedListing = z.infer<typeof ScrapedListingSchema>;

/** A scraped copy with its URL and the trust level computed from its source. */
export type ScrapedCopy = ScrapedListing & {
  readonly url: string;
  readonly trust: CopyTrust;
};

/** Firecrawl scrape response; the extracted object is validated separately. */
const FirecrawlScrapeResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    json: z.record(z.string(), z.unknown()),
  }),
});

/** JSON schema sent to Firecrawl describing the fields to extract. */
const EXTRACTION_SCHEMA = {
  type: 'object',
  properties: {
    rentMin: {
      type: 'number',
      description: 'Lowest monthly rent in US dollars shown for this rental.',
    },
    rentMax: {
      type: 'number',
      description:
        'Highest monthly rent in US dollars; the same as rentMin when there is one price.',
    },
    bedrooms: {
      type: 'string',
      description: "Number of bedrooms: 'room', 'studio', '1', '2', '3', or '4+'.",
    },
    phone: { type: 'string', description: 'Contact phone number for this listing.' },
    email: { type: 'string', description: 'Contact email address for this listing.' },
    mlsNumber: {
      type: 'string',
      description: "MLS listing number, only if the page shows one (e.g. 'MLS# ML81985432').",
    },
    listingType: {
      type: 'string',
      enum: LISTING_TYPES,
      description: 'Whether the property is offered for rent, for sale, sold, or off the market.',
    },
  },
} as const;

/** Instructions sent to Firecrawl with the extraction schema. */
const EXTRACTION_PROMPT =
  'Extract the details of the rental listing on this page. Leave out any field the page does not show.';

/**
 * Computes how much a copy is trusted from its MLS number and its site.
 *
 * @param url URL of the copy.
 * @param mlsNumber MLS number shown on the page, or null.
 * @return 'mls', 'portal', or 'open'.
 */
function trustFor(url: string, mlsNumber: string | null): CopyTrust {
  if (mlsNumber) {
    return 'mls';
  }
  const host = parseHttpUrl(url)?.hostname.toLowerCase();
  if (!host) {
    return 'open';
  }
  return TRUSTED_PORTALS.some((domain) => isOnDomain(host, domain)) ? 'portal' : 'open';
}

/**
 * Reads a scraped copy from a Firecrawl scrape response.
 *
 * @param url URL of the copy.
 * @param json Response body.
 * @return The scraped copy, or null if the response is malformed.
 */
function readScrapedCopy(url: string, json: unknown): ScrapedCopy | null {
  const response = FirecrawlScrapeResponseSchema.safeParse(json);
  if (!response.success) {
    return null;
  }
  const listing = ScrapedListingSchema.safeParse(response.data.data.json);
  if (!listing.success) {
    return null;
  }
  return { ...listing.data, url, trust: trustFor(url, listing.data.mlsNumber) };
}

/**
 * Scrapes one listing copy with Firecrawl JSON extraction.
 *
 * @param url URL of the copy.
 * @return The scraped copy, or null if the scrape failed.
 */
export function scrapeListingCopy(url: string): Promise<ScrapedCopy | null> {
  return runApiRequest(
    process.env.FIRECRAWL_API_KEY?.trim(),
    (apiKey) => ({
      url: FIRECRAWL_SCRAPE_URL,
      headers: { Authorization: `Bearer ${apiKey}` },
      body: {
        url,
        formats: [{ type: 'json', schema: EXTRACTION_SCHEMA, prompt: EXTRACTION_PROMPT }],
      },
    }),
    (json) => readScrapedCopy(url, json),
    SCRAPE_TIMEOUT_MS,
  );
}

/**
 * Normalizes a phone number to its last 10 digits.
 *
 * @param phone Phone number in any format.
 * @return The last 10 digits, or null if it has fewer than 10 digits.
 */
function normalizePhone(phone: string | null | undefined): string | null {
  const digits = phone?.replace(/\D/g, '') ?? '';
  return digits.length >= PHONE_DIGITS ? digits.slice(-PHONE_DIGITS) : null;
}

/**
 * Normalizes an email address for comparison.
 *
 * @param email Email address.
 * @return The trimmed, lowercased address, or null if it is not an address.
 */
function normalizeEmail(email: string | null | undefined): string | null {
  const normalized = email?.trim().toLowerCase() ?? '';
  return normalized.includes('@') ? normalized : null;
}

/**
 * Returns the domain of a normalized email address.
 *
 * @param email Normalized email address.
 * @return The part after the last "@".
 */
function emailDomain(email: string): string {
  return email.slice(email.lastIndexOf('@') + 1);
}

/**
 * Formats a 10-digit phone number for messages.
 *
 * @param digits 10-digit phone number.
 * @return The number as (XXX) XXX-XXXX.
 */
function formatPhone(digits: string): string {
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
}

/**
 * Formats a rent for messages.
 *
 * @param rent Monthly rent in US dollars.
 * @return The rent as a whole-dollar amount, e.g. "$2,000".
 */
function formatRent(rent: number): string {
  return `$${Math.round(rent).toLocaleString('en-US')}`;
}

/**
 * Returns the median of a non-empty list of numbers.
 *
 * @param values Numbers to take the median of.
 * @return The middle value, or the average of the two middle values.
 */
function median(values: readonly number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

/**
 * Checks whether a copy can be compared with the listing.
 *
 * @param copy Scraped copy.
 * @param bedrooms The listing's bedrooms.
 * @return True if the copy is for rent (or unknown), the same unit size, and has some detail.
 */
function isComparable(copy: ScrapedCopy, bedrooms: BedroomValue): boolean {
  return (
    COMPARABLE_LISTING_TYPES.includes(copy.listingType) &&
    (copy.bedrooms === null || copy.bedrooms === bedrooms) &&
    (copy.rentMin !== null ||
      normalizePhone(copy.phone) !== null ||
      normalizeEmail(copy.email) !== null)
  );
}

/** Result of comparing the listing's rent with the reference copies. */
interface PriceCheck {
  readonly rent: number;
  readonly referenceRent: number;
  /** How far the listing's rent is below the reference rent, as a fraction (negative if above). */
  readonly gap: number;
  readonly mismatch: boolean;
}

/**
 * Compares the listing's rent with the median rent of the reference copies.
 *
 * @param rent The listing's rent.
 * @param reference Reference copies.
 * @return The comparison, or null if no reference copy has a rent.
 */
function checkPrice(rent: number, reference: readonly ScrapedCopy[]): PriceCheck | null {
  const rents = reference
    .map((copy) => copy.rentMin)
    .filter((copyRent): copyRent is number => copyRent !== null);
  if (rents.length === 0) {
    return null;
  }
  const referenceRent = median(rents);
  const gap = (referenceRent - rent) / referenceRent;
  return { rent, referenceRent, gap, mismatch: gap >= RENT_GAP_THRESHOLD - GAP_EPSILON };
}

/** Result of comparing the listing's contact with the reference copies. */
interface ContactCheck {
  readonly outcome: 'match' | 'mismatch' | 'none';
  readonly field: ContactField | null;
  /** Reference values the listing was compared with, formatted for messages. */
  readonly referenceValues: readonly string[];
}

/**
 * Compares the listing's phone (or, if phones can't be compared, its email) with the reference copies.
 *
 * @param phone The listing's phone.
 * @param email The listing's email.
 * @param reference Reference copies.
 * @return Whether the contact matched, did not match, or could not be compared.
 */
function checkContact(
  phone: string | null | undefined,
  email: string | null | undefined,
  reference: readonly ScrapedCopy[],
): ContactCheck {
  const listingPhone = normalizePhone(phone);
  const referencePhones = [
    ...new Set(reference.map((copy) => normalizePhone(copy.phone)).filter((p) => p !== null)),
  ];
  if (listingPhone && referencePhones.length > 0) {
    return {
      outcome: referencePhones.includes(listingPhone) ? 'match' : 'mismatch',
      field: 'phone',
      referenceValues: referencePhones.map(formatPhone),
    };
  }

  const listingEmail = normalizeEmail(email);
  const referenceEmails = [
    ...new Set(reference.map((copy) => normalizeEmail(copy.email)).filter((e) => e !== null)),
  ];
  if (listingEmail && referenceEmails.length > 0) {
    const listingDomain = emailDomain(listingEmail);
    const matches = referenceEmails.some((referenceEmail) => {
      const domain = emailDomain(referenceEmail);
      return (
        referenceEmail === listingEmail ||
        (domain === listingDomain && !FREE_EMAIL_DOMAINS.includes(domain))
      );
    });
    return {
      outcome: matches ? 'match' : 'mismatch',
      field: 'email',
      referenceValues: referenceEmails,
    };
  }

  return { outcome: 'none', field: null, referenceValues: [] };
}

/**
 * Describes how far the listing's rent is below the reference rent.
 *
 * @param price Result of checkPrice.
 * @return e.g. "Rent ($1,700) is 15% below the $2,000 on trusted copies".
 */
function describeRentGap(price: PriceCheck): string {
  const percent = Math.round(price.gap * 100);
  return (
    `Rent (${formatRent(price.rent)}) is ${percent}% below the ` +
    `${formatRent(price.referenceRent)} on trusted copies`
  );
}

/**
 * Compares a listing with scraped copies of it and decides whether to flag a mismatch.
 * Makes no network calls.
 *
 * @param listing The listing being checked, already validated by checkListingCopies.
 * @param search Result of findListingCopies for the listing.
 * @param copies Scraped copies; copies that failed to scrape are left out.
 * @return The search result with status, flag, and message set, and each match's scraped rent.
 */
export function compareListingCopies(
  listing: ListingComparison,
  search: ListingSearchResult,
  copies: readonly ScrapedCopy[],
): ListingSearchResult {
  const { rent, bedrooms, phone, email } = listing;

  const rentByUrl = new Map(copies.map((copy) => [copy.url, copy.rentMin]));
  const matches: ListingMatch[] = search.matches.map((match) => ({
    ...match,
    rent: rentByUrl.get(match.url) ?? null,
  }));
  const failedSources = [...search.failedSources];

  const result = (
    status: 'compliant' | 'violation' | 'skipped',
    message: string,
  ): ListingSearchResult => ({
    status,
    flag: status === 'violation' ? 'DUPLICATE_LISTING_MISMATCH' : null,
    message,
    matches,
    failedSources,
  });

  if (search.matches.length === 0) {
    return result(
      'skipped',
      failedSources.length > 0 ? SKIPPED_MESSAGES.searchFailed : SKIPPED_MESSAGES.noCopies,
    );
  }
  if (copies.length === 0) {
    return result('skipped', SKIPPED_MESSAGES.unreadable);
  }
  if (copies.every((copy) => copy.trust === 'open')) {
    return result('skipped', SKIPPED_MESSAGES.onlyOpen);
  }

  const comparable = copies.filter((copy) => isComparable(copy, bedrooms));
  const mlsCopies = comparable.filter((copy) => copy.trust === 'mls');
  const reference =
    mlsCopies.length > 0 ? mlsCopies : comparable.filter((copy) => copy.trust === 'portal');
  if (reference.length === 0) {
    return result('skipped', SKIPPED_MESSAGES.notComparable);
  }

  const price = checkPrice(rent, reference);
  const contact = checkContact(phone, email, reference);

  if (contact.outcome === 'match') {
    if (price?.mismatch) {
      return result(
        'compliant',
        `${describeRentGap(price)}, but the ${contact.field} matches the ` +
          'listing on trusted sites, so it is likely the same landlord.',
      );
    }
    return result('compliant', `The ${contact.field} matches the listing on trusted sites.`);
  }

  // A contact mismatch alone is only reported in the message, not flagged: real landlords often
  // show a different call-forwarding number or address on each site.
  const contactNote =
    contact.outcome === 'mismatch'
      ? `The ${contact.field} does not match the ${contact.field} on trusted copies ` +
        `(${contact.referenceValues.join(', ')}).`
      : null;

  if (price?.mismatch) {
    const rentNote = `${describeRentGap(price)}.`;
    return result('violation', contactNote ? `${rentNote} ${contactNote}` : rentNote);
  }
  if (contactNote) {
    return result('compliant', contactNote);
  }

  return result('compliant', 'Copies on trusted sites agree with this listing.');
}

/**
 * Scrapes every copy found by findListingCopies in parallel and compares them with the listing.
 * Scrape failures are left out; the function does not throw for them.
 *
 * @param listing The listing being checked.
 * @param search Result of findListingCopies for the listing.
 * @return Envelope with the search result's status, flag, and message set, or a failure (before
 *   any network call) when the listing input is invalid.
 */
export async function checkListingCopies(
  listing: ListingComparisonInput,
  search: ListingSearchResult,
): Promise<ServiceResult<ListingSearchResult>> {
  const parsed = ListingComparisonInputSchema.safeParse(listing);
  if (!parsed.success) {
    return invalidInput(INVALID_LISTING_COMPARISON_INPUT, parsed.error);
  }
  const settled = await Promise.allSettled(
    search.matches.map((match) => scrapeListingCopy(match.url)),
  );
  const copies = settled.flatMap((outcome) =>
    outcome.status === 'fulfilled' && outcome.value ? [outcome.value] : [],
  );
  return ok(compareListingCopies(parsed.data, search, copies));
}
