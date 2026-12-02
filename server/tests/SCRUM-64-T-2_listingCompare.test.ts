import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { dataOf } from './helpers/serviceResult.js';
import {
  checkListingCopies,
  compareListingCopies,
  INVALID_LISTING_COMPARISON_INPUT,
  SCRAPE_TIMEOUT_MS,
  scrapeListingCopy,
  type ListingComparisonInput,
  type ScrapedCopy,
} from '../src/services/listingCompare.service.js';
import type { ListingSearchResult } from '../src/services/listingSearch.service.js';

const SCRAPE_URL = 'https://api.firecrawl.dev/v2/scrape';

/** A 1-bedroom listing at $2,000 with no contact details. */
const LISTING: ListingComparisonInput = { rent: 2000, bedrooms: '1' };

let copyCount = 0;

/**
 * Builds a scraped copy: by default a trusted Zillow copy of a 1-bedroom at $2,000 with no contact.
 *
 * @param overrides Fields to change.
 * @return The copy.
 */
function copy(overrides: Partial<ScrapedCopy> = {}): ScrapedCopy {
  copyCount += 1;
  return {
    url: `https://www.zillow.com/homedetails/${copyCount}_zpid/`,
    trust: 'portal',
    rentMin: 2000,
    rentMax: 2000,
    bedrooms: '1',
    phone: null,
    email: null,
    mlsNumber: null,
    listingType: 'for_rent',
    ...overrides,
  };
}

/**
 * Builds the findListingCopies result that found the given copies.
 *
 * @param copies Copies whose URLs were found.
 * @return A search result with one match per copy and no failed sources.
 */
function searchFor(copies: readonly ScrapedCopy[]): ListingSearchResult {
  return {
    matches: copies.map((c) => ({
      url: c.url,
      site: 'zillow.com',
      title: null,
      matchedBy: ['address'],
    })),
    failedSources: [],
  };
}

/**
 * Compares a listing with copies, as if the search found exactly those copies.
 *
 * @param listing The listing.
 * @param copies The scraped copies.
 * @return The comparison result.
 */
function compare(listing: ListingComparisonInput, copies: readonly ScrapedCopy[]) {
  return compareListingCopies(listing, searchFor(copies), copies);
}

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

const scrapeBody = (json: unknown) => ({ success: true, data: { json } });

type Handler = (init: RequestInit) => Promise<Response> | Response;

/** A fetch handler that never resolves until its abort signal fires. */
const hangUntilAborted: Handler = (init) =>
  new Promise<Response>((_, reject) => {
    init.signal?.addEventListener('abort', () => reject(new Error('aborted')));
  });

/** The part of a scrape request body the mock reads: the page being scraped. */
const ScrapeRequestBodySchema = z.object({ url: z.string() });

/**
 * Installs a fetch mock that answers each scrape based on the URL being scraped.
 *
 * @param handlers Handler for each scraped page URL.
 * @return The fetch mock.
 */
function mockScrapes(handlers: Record<string, Handler>) {
  const fetchMock = vi.fn(async (input: string | URL | Request, init: RequestInit = {}) => {
    const { url } = ScrapeRequestBodySchema.parse(JSON.parse(String(init.body)));
    const handler = handlers[url];
    if (String(input) !== SCRAPE_URL || !handler) {
      throw new Error(`Unexpected fetch for ${url}`);
    }
    return handler(init);
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

beforeEach(() => {
  vi.stubEnv('FIRECRAWL_API_KEY', 'test-firecrawl-key');
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe('SCRUM-64-T-2: listing copy comparison', () => {
  it('[Criterion 1] flags a listing whose rent is at least 15% below the reference rent when the contact does not match', () => {
    const reference = [copy({ rentMin: 2000, rentMax: 2000 })];

    const fifteen = compare({ ...LISTING, rent: 1700 }, reference);
    expect(fifteen.status).toBe('violation');
    expect(fifteen.flag).toBe('DUPLICATE_LISTING_MISMATCH');
    expect(fifteen.message).toMatch(/rent/i);

    for (const rent of [1720, 2400]) {
      const result = compare({ ...LISTING, rent }, reference);
      expect(result.status).toBe('compliant');
      expect(result.flag).toBeNull();
    }
  });

  it('[Criterion 2] uses MLS copies first and never uses open-site copies as the reference', () => {
    const listing = { ...LISTING, rent: 1700 };

    const mlsWins = compare(listing, [
      copy({ trust: 'mls', mlsNumber: 'ML81985432', rentMin: 2000, rentMax: 2000 }),
      copy({ rentMin: 1700, rentMax: 1700 }),
    ]);
    expect(mlsWins.status).toBe('violation');

    const marketplace = copy({
      url: 'https://www.facebook.com/marketplace/item/1/',
      trust: 'open',
      rentMin: 1700,
      rentMax: 1700,
    });
    expect(compare(listing, [marketplace]).status).toBe('skipped');

    const openIgnored = compare(listing, [
      copy({ trust: 'open', url: 'https://example.com/a', rentMin: 1500, rentMax: 1500 }),
      copy({ rentMin: 1750, rentMax: 1750 }),
    ]);
    expect(openIgnored.status).toBe('compliant');
    expect(openIgnored.flag).toBeNull();

    // A scammer's own cross-post at the scam price must not pull the reference down:
    // counting it would make the median $1,850 and hide the 15% gap from the $2,000 copy.
    const crossPosted = compare(listing, [
      copy({ rentMin: 2000, rentMax: 2000 }),
      copy({ trust: 'open', url: 'https://example.com/b', rentMin: 1700, rentMax: 1700 }),
    ]);
    expect(crossPosted.status).toBe('violation');
  });

  it('[Criterion 3] compares against the median rent of comparable reference copies', () => {
    const three = [1900, 2000, 3000].map((rent) => copy({ rentMin: rent, rentMax: rent }));
    // Median $2,000 -> flagged at $1,700 (the lowest, $1,900, would not flag it)...
    expect(compare({ ...LISTING, rent: 1700 }, three).status).toBe('violation');
    // ...and not flagged at $1,720 (the average, $2,300, would flag it).
    expect(compare({ ...LISTING, rent: 1720 }, three).status).toBe('compliant');

    // A $2,000-$3,500 range counts as $2,000 (its maximum would flag $1,720).
    const range = [copy({ rentMin: 2000, rentMax: 3500 })];
    expect(compare({ ...LISTING, rent: 1720 }, range).status).toBe('compliant');
    expect(compare({ ...LISTING, rent: 1700 }, range).status).toBe('violation');

    // A 2-bedroom at $5,000 and a $900,000 sale are left out; with them the median would be $5,000.
    const mixed = [
      copy({ rentMin: 2000, rentMax: 2000 }),
      copy({ bedrooms: '2', rentMin: 5000, rentMax: 5000 }),
      copy({ listingType: 'for_sale', rentMin: 900000, rentMax: 900000 }),
    ];
    const result = compare({ ...LISTING, rent: 1720 }, mixed);
    expect(result.status).toBe('compliant');
    expect(result.matches.map((match) => match.rent)).toEqual([2000, 5000, 900000]);
  });

  it('[Criterion 4] reports a listing phone that matches no reference copy without flagging it', () => {
    const reference = [copy({ phone: '(831) 555-0199' })];

    const different = compare({ ...LISTING, phone: '831-555-0100' }, reference);
    expect(different).toMatchObject({ status: 'compliant', flag: null });
    expect(different.message).toMatch(/phone does not match/i);
    expect(different.message).toContain('(831) 555-0199');

    const sameNumber = compare({ ...LISTING, phone: '+1 831.555.0199' }, reference);
    expect(sameNumber).toMatchObject({ status: 'compliant', flag: null });
    expect(sameNumber.message).not.toMatch(/does not match/i);

    // A lower rent is still flagged, and the message also reports the phone mismatch.
    const lowerRent = compare({ ...LISTING, rent: 1700, phone: '831-555-0100' }, reference);
    expect(lowerRent).toMatchObject({ status: 'violation', flag: 'DUPLICATE_LISTING_MISMATCH' });
    expect(lowerRent.message).toMatch(/rent/i);
    expect(lowerRent.message).toMatch(/phone does not match/i);
  });

  it('[Criterion 5] compares email when phones are not available', () => {
    const company = [copy({ email: 'leasing@riverrow.com' })];

    const scam = compare({ ...LISTING, email: 'scam@gmail.com' }, company);
    expect(scam).toMatchObject({ status: 'compliant', flag: null });
    expect(scam.message).toMatch(/email does not match/i);

    const sameCompany = compare({ ...LISTING, email: 'john@riverrow.com' }, company);
    expect(sameCompany).toMatchObject({ status: 'compliant', flag: null });
    expect(sameCompany.message).not.toMatch(/does not match/i);

    const freeDomain = compare({ ...LISTING, email: 'a@gmail.com' }, [
      copy({ email: 'b@gmail.com' }),
    ]);
    expect(freeDomain).toMatchObject({ status: 'compliant', flag: null });
    expect(freeDomain.message).toMatch(/email does not match/i);

    // A listing phone with no phone on the copies falls back to email.
    const phoneOnlyOnListing = compare(
      { ...LISTING, phone: '831-555-0100', email: 'scam@gmail.com' },
      company,
    );
    expect(phoneOnlyOnListing.message).toMatch(/email does not match/i);
  });

  it('[Criterion 6] returns compliant when the contact matches or the reference copies agree with the listing', () => {
    const samePhone = compare({ ...LISTING, phone: '831-555-0199' }, [
      copy({ phone: '831-555-0199' }),
    ]);
    expect(samePhone).toMatchObject({ status: 'compliant', flag: null });

    const lowerRentSamePhone = compare({ ...LISTING, rent: 1600, phone: '831-555-0199' }, [
      copy({ phone: '(831) 555-0199' }),
    ]);
    expect(lowerRentSamePhone).toMatchObject({ status: 'compliant', flag: null });
    expect(lowerRentSamePhone.message).toMatch(/rent/i);
    expect(lowerRentSamePhone.message).toContain('20%');

    const lowerRentSameCompany = compare({ ...LISTING, rent: 1600, email: 'john@riverrow.com' }, [
      copy({ email: 'leasing@riverrow.com' }),
    ]);
    expect(lowerRentSameCompany).toMatchObject({ status: 'compliant', flag: null });

    expect(compare(LISTING, [copy()])).toMatchObject({ status: 'compliant', flag: null });
  });

  it('[Criterion 7] skips with a reason when copies cannot be compared', () => {
    const searchFailed = compareListingCopies(
      LISTING,
      { matches: [], failedSources: ['address'] },
      [],
    );
    const noCopies = compareListingCopies(LISTING, { matches: [], failedSources: [] }, []);
    const onlyOpen = compare(LISTING, [
      copy({ trust: 'open', url: 'https://www.facebook.com/marketplace/item/9/' }),
    ]);
    const onlyTwoBedroom = compare(LISTING, [copy({ bedrooms: '2' }), copy({ bedrooms: '2' })]);

    const results = [searchFailed, noCopies, onlyOpen, onlyTwoBedroom];
    for (const result of results) {
      expect(result.status).toBe('skipped');
      expect(result.flag).toBeNull();
      expect(result.message).toBeTruthy();
    }
    expect(new Set(results.map((result) => result.message)).size).toBe(results.length);
    expect(searchFailed.failedSources).toEqual(['address']);
  });

  it('[Criterion 8] scrapes every match in parallel and tolerates failed scrapes', async () => {
    vi.useFakeTimers();
    const urls = [
      'https://www.zillow.com/homedetails/a_zpid/',
      'https://www.redfin.com/CA/Santa-Cruz/b',
      'https://www.trulia.com/home/c',
    ];
    const fetchMock = mockScrapes({
      [urls[0]]: () => jsonResponse({ error: 'boom' }, 500),
      [urls[1]]: hangUntilAborted,
      [urls[2]]: () =>
        jsonResponse(
          scrapeBody({ rentMin: 2000, rentMax: 2000, bedrooms: '1', listingType: 'for_rent' }),
        ),
    });
    const search: ListingSearchResult = {
      matches: urls.map((url) => ({ url, site: 'x', title: null, matchedBy: ['address'] })),
      failedSources: [],
    };

    const pending = checkListingCopies(LISTING, search);
    await vi.advanceTimersByTimeAsync(SCRAPE_TIMEOUT_MS);
    const result = dataOf(await pending);

    expect(fetchMock).toHaveBeenCalledTimes(3);
    for (const [input, init] of fetchMock.mock.calls) {
      expect(String(input)).toBe(SCRAPE_URL);
      expect(init?.method).toBe('POST');
      expect(init?.headers).toMatchObject({ Authorization: 'Bearer test-firecrawl-key' });
      expect(JSON.parse(String(init?.body)).formats[0].type).toBe('json');
    }
    expect(result).toMatchObject({ status: 'compliant', flag: null });
    expect(result.matches.map((match) => match.rent)).toEqual([null, null, 2000]);
  });

  it('[Criterion 2] marks a scraped copy as MLS, trusted site, or open site', async () => {
    const mls = 'https://www.facebook.com/marketplace/item/1/';
    const portal = 'https://www.zillow.com/homedetails/2_zpid/';
    const open = 'https://www.facebook.com/marketplace/item/3/';
    mockScrapes({
      [mls]: () => jsonResponse(scrapeBody({ rentMin: 2000, mlsNumber: 'ML81985432' })),
      [portal]: () => jsonResponse(scrapeBody({ rentMin: 2000 })),
      [open]: () => jsonResponse(scrapeBody({ rentMin: 2000 })),
    });

    // An MLS number makes any page trusted, even on an open site.
    expect(await scrapeListingCopy(mls)).toMatchObject({ trust: 'mls' });
    expect(await scrapeListingCopy(portal)).toMatchObject({ trust: 'portal' });
    expect(await scrapeListingCopy(open)).toMatchObject({ trust: 'open' });
  });

  it('[Criterion 8] skips malformed scrape data and cleans up fields in unexpected forms', async () => {
    const odd = 'https://www.zillow.com/homedetails/2_zpid/';
    const malformed = 'https://www.zumper.com/apartment-buildings/4';
    mockScrapes({
      [odd]: () =>
        jsonResponse(
          scrapeBody({ rentMin: 2100, rentMax: 1900, bedrooms: 2, listingType: 'nonsense' }),
        ),
      [malformed]: () => jsonResponse(scrapeBody('not an object')),
    });

    expect(await scrapeListingCopy(odd)).toMatchObject({
      rentMin: 1900,
      rentMax: 2100,
      bedrooms: '2',
      listingType: 'unknown',
    });
    expect(await scrapeListingCopy(malformed)).toBeNull();
  });

  it('[Criterion 8] skips without calling Firecrawl when the API key is missing', async () => {
    vi.stubEnv('FIRECRAWL_API_KEY', '');
    const fetchMock = mockScrapes({});
    const reference = [copy()];

    const result = dataOf(await checkListingCopies(LISTING, searchFor(reference)));

    expect(result).toMatchObject({ status: 'skipped', flag: null });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    ['a rent of 0', { rent: 0, bedrooms: '1' }],
    ['a negative rent', { rent: -100, bedrooms: '1' }],
    ['an unknown bedroom value', { rent: 2000, bedrooms: '7' }],
    ['an invalid email', { rent: 2000, bedrooms: '1', email: 'not-an-email' }],
  ])('[Criterion 9] rejects %s before any network call', async (_label, listing) => {
    const fetchMock = mockScrapes({});

    // The cast is intentional: these inputs are invalid on purpose, so TypeScript would
    // reject them without it, and the test checks that Zod rejects them at runtime.
    const result = await checkListingCopies(listing as ListingComparisonInput, searchFor([copy()]));

    expect(result).toMatchObject({ success: false, error: INVALID_LISTING_COMPARISON_INPUT });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
