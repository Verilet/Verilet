import { z } from 'zod';

/** Maximum number of listing copies returned. */
export const MAX_MATCHES = 5;

/** Maximum number of listing photos sent to Google Cloud Vision. */
export const MAX_PHOTOS = 5;

/** Timeout for each outside API call, in milliseconds. */
export const SEARCH_TIMEOUT_MS = 5000;

/** Sources queried by findListingCopies when searching for duplicate listings. */
export const LISTING_SEARCH_SOURCES = ['address', 'photo'] as const;

/**
 * Sites never returned as a listing copy. Subdomains count (e.g. sfbay.craigslist.org).
 * Craigslist is blocked because it is the source being checked; the others host images,
 * not rental listings. Every other site is kept.
 */
export const BLOCKED_SITES: readonly string[] = [
  'craigslist.org',
  'pinterest.com',
  'pinterest.ca',
  'pinterest.co.uk',
  'pinterest.com.au',
  'imgur.com',
  'flickr.com',
  'photobucket.com',
  'imgbb.com',
  'ibb.co',
  'postimg.cc',
  'shutterstock.com',
  'istockphoto.com',
  'gettyimages.com',
  'alamy.com',
  'dreamstime.com',
  'depositphotos.com',
  '123rf.com',
  'unsplash.com',
  'stock.adobe.com',
];

/** Firecrawl web search endpoint. */
const FIRECRAWL_SEARCH_URL = 'https://api.firecrawl.dev/v2/search';

/** Number of results requested from Firecrawl before filtering. */
const FIRECRAWL_RESULT_LIMIT = 10;

/** Google Cloud Vision image annotation endpoint. */
const VISION_ANNOTATE_URL = 'https://vision.googleapis.com/v1/images:annotate';

/** Facebook path prefix that counts as a rental listing; other Facebook pages are dropped. */
const FACEBOOK_MARKETPLACE_PATH = '/marketplace';

/** A web URL using the http or https protocol. */
const httpUrl = () => z.url({ protocol: /^https?$/ });

/** Input for findListingCopies. Needs an address, at least one photo, or both. */
export const ListingSearchInputSchema = z
  .object({
    /** Listing address; an empty or whitespace-only address counts as missing. */
    address: z
      .string()
      .trim()
      .nullish()
      .transform((address) => address || null),
    /** Listing photo URLs. */
    photos: z.array(httpUrl()).default([]),
    /** Base64-encoded uploaded listing photo contents. */
    photoData: z.array(z.string().trim().min(1)).default([]),
    /** The listing's own URL, never returned as a match. */
    excludeUrl: httpUrl().nullish(),
  })
  .refine(
    (input) => input.address !== null || input.photos.length > 0 || input.photoData.length > 0,
    {
      message: 'An address or at least one photo is required',
      path: ['address'],
    },
  );

/** Input accepted by findListingCopies (photos may be omitted). */
export type ListingSearchInput = z.input<typeof ListingSearchInputSchema>;

/** Search source that found a listing. */
export type SearchSource = 'address' | 'photo';

/** Evaluation status read by the scoring engine (SCRUM-70-T-2). */
export type ListingSearchStatus = 'compliant' | 'warning' | 'violation' | 'skipped';

/** Fraud flag set when listing copies differ significantly in rent or contact info. */
export type ListingSearchFlag = 'DUPLICATE_LISTING_MISMATCH' | null;

/** A copy of the listing found on another site. */
export interface ListingMatch {
  readonly url: string;
  /** The page's hostname without a leading "www." (e.g. "zillow.com"). */
  readonly site: string;
  readonly title: string | null;
  readonly matchedBy: readonly SearchSource[];
  /** Rent scraped from the copy; not set by findListingCopies (filled in by SCRUM-64-T-2). */
  readonly rent?: number | null;
}

/**
 * Result of findListingCopies. status, flag, and message are not set by findListingCopies;
 * they are read by the scoring engine and set once copies are compared (SCRUM-64-T-2).
 */
export interface ListingSearchResult {
  readonly status?: ListingSearchStatus;
  readonly flag?: ListingSearchFlag;
  readonly message?: string;
  readonly matches: readonly ListingMatch[];
  readonly failedSources: readonly SearchSource[];
}

/** Firecrawl search response; individual results are validated separately. */
const FirecrawlResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    web: z.array(z.unknown()).optional(),
  }),
});

/** A single Firecrawl web result. */
const FirecrawlResultSchema = z.object({
  url: z.string(),
  title: z.string().nullish(),
});

/** Google Cloud Vision response; individual pages are validated separately. */
const VisionResponseSchema = z.object({
  responses: z.array(
    z.object({
      webDetection: z
        .object({
          pagesWithMatchingImages: z.array(z.unknown()).optional(),
        })
        .optional(),
    }),
  ),
});

/** A single Vision page that contains a matching image. */
const VisionPageSchema = z.object({
  url: z.string(),
  pageTitle: z.string().nullish(),
});

/** A search result before filtering. */
interface SearchHit {
  readonly url: string;
  readonly title: string | null;
}

/** A match being collected; matchedBy can grow when both searches find it. */
interface CollectedMatch {
  readonly url: string;
  readonly site: string;
  readonly title: string | null;
  readonly matchedBy: SearchSource[];
}

/**
 * Parses a URL once, so the helpers that use it can share the parsed URL.
 *
 * @param rawUrl URL text, e.g. from a search API.
 * @return The parsed URL, or null if it is not a valid http(s) URL.
 */
export function parseHttpUrl(rawUrl: string): URL | null {
  try {
    const url = new URL(rawUrl);
    return url.protocol === 'http:' || url.protocol === 'https:' ? url : null;
  } catch {
    return null;
  }
}

/**
 * Normalizes a URL for comparison by removing a leading "www.", the query string, the hash,
 * and a trailing slash.
 *
 * @param url Parsed URL.
 * @return The normalized URL.
 */
function normalizeUrl(url: URL): string {
  const host = url.hostname.replace(/^www\./, '');
  return `${url.protocol}//${host}${url.pathname}`.replace(/\/$/, '');
}

/**
 * Checks whether a hostname is a domain or a subdomain of it.
 *
 * @param host Lowercase hostname.
 * @param domain Domain to compare against.
 * @return True if host is domain or ends with ".domain".
 */
export function isOnDomain(host: string, domain: string): boolean {
  return host === domain || host.endsWith(`.${domain}`);
}

/**
 * Returns the site name for a URL, or null if the URL should be dropped: on a blocked site,
 * or a Facebook page outside Marketplace.
 *
 * @param url Parsed URL of a search result.
 * @return The hostname without a leading "www.", or null.
 */
function siteFor(url: URL): string | null {
  const host = url.hostname.toLowerCase();
  if (BLOCKED_SITES.some((domain) => isOnDomain(host, domain))) {
    return null;
  }
  if (isOnDomain(host, 'facebook.com') && !url.pathname.startsWith(FACEBOOK_MARKETPLACE_PATH)) {
    return null;
  }
  return host.replace(/^www\./, '');
}

/**
 * Removes HTML tags (Vision page titles can contain <b> tags) and blank titles.
 *
 * @param title Raw title from a search API.
 * @return The cleaned title, or null if it is empty.
 */
function cleanTitle(title: string | null | undefined): string | null {
  const cleaned = title?.replace(/<[^>]*>/g, '').trim();
  return cleaned || null;
}

/**
 * Sends a JSON POST request with a timeout and returns the parsed JSON body.
 * Throws on network errors, timeouts, and non-2xx responses.
 *
 * @param url Endpoint URL.
 * @param headers Request headers, including authentication.
 * @param body JSON request body.
 * @param timeoutMs Milliseconds to wait before cancelling the request.
 * @return The parsed response body.
 */
export async function postJson(
  url: string,
  headers: Record<string, string>,
  body: unknown,
  timeoutMs: number,
): Promise<unknown> {
  // A setTimeout-based abort (rather than AbortSignal.timeout) so tests can use fake timers.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`API responded with status ${response.status}`);
    }
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

/** An outside API request: where to send it, its headers, and its JSON body. */
export interface ApiRequest {
  readonly url: string;
  readonly headers: Record<string, string>;
  readonly body: unknown;
}

/**
 * Calls an outside API and turns any failure into null: a missing API key, a network error,
 * a timeout, a non-2xx status, or a response that does not match its schema.
 *
 * @param apiKey API key, or undefined if it is not configured.
 * @param buildRequest Builds the request from the API key.
 * @param readResponse Reads the result from the response body, or returns null if it is malformed.
 * @param timeoutMs Milliseconds to wait before cancelling the request.
 * @return The result, or null if the call failed.
 */
export async function runApiRequest<T>(
  apiKey: string | undefined,
  buildRequest: (apiKey: string) => ApiRequest,
  readResponse: (json: unknown) => T | null,
  timeoutMs: number,
): Promise<T | null> {
  if (!apiKey) {
    return null;
  }
  try {
    const { url, headers, body } = buildRequest(apiKey);
    return readResponse(await postJson(url, headers, body, timeoutMs));
  } catch {
    return null;
  }
}

/**
 * Validates each raw result and converts the valid ones to search hits; malformed results
 * are skipped.
 *
 * @param items Raw results from a search response.
 * @param schema Zod schema for one result.
 * @param toHit Converts a valid result to a search hit.
 * @return Search hits for the valid results, in order.
 */
function collectHits<T>(
  items: readonly unknown[],
  schema: z.ZodType<T>,
  toHit: (item: T) => SearchHit,
): SearchHit[] {
  return items.flatMap((item) => {
    const result = schema.safeParse(item);
    return result.success ? [toHit(result.data)] : [];
  });
}

/**
 * Reads search hits from a Firecrawl search response.
 *
 * @param json Response body.
 * @return Search hits, or null if the response is malformed.
 */
function readFirecrawlHits(json: unknown): SearchHit[] | null {
  const parsed = FirecrawlResponseSchema.safeParse(json);
  if (!parsed.success) {
    return null;
  }
  return collectHits(parsed.data.data.web ?? [], FirecrawlResultSchema, (result) => ({
    url: result.url,
    title: cleanTitle(result.title),
  }));
}

/**
 * Reads search hits from a Google Cloud Vision response, across all photos in order.
 *
 * @param json Response body.
 * @return Search hits, or null if the response is malformed.
 */
function readVisionHits(json: unknown): SearchHit[] | null {
  const parsed = VisionResponseSchema.safeParse(json);
  if (!parsed.success) {
    return null;
  }
  const pages = parsed.data.responses.flatMap(
    (imageResponse) => imageResponse.webDetection?.pagesWithMatchingImages ?? [],
  );
  return collectHits(pages, VisionPageSchema, (page) => ({
    url: page.url,
    title: cleanTitle(page.pageTitle),
  }));
}

/**
 * Searches the web for the address with Firecrawl.
 *
 * @param address Listing address.
 * @return Search hits in the order returned, or null if the search failed.
 */
function searchByAddress(address: string): Promise<SearchHit[] | null> {
  return runApiRequest(
    process.env.FIRECRAWL_API_KEY?.trim(),
    (apiKey) => ({
      url: FIRECRAWL_SEARCH_URL,
      headers: { Authorization: `Bearer ${apiKey}` },
      body: {
        query: `"${address.replace(/"/g, '')}" rent`,
        limit: FIRECRAWL_RESULT_LIMIT,
        excludeDomains: BLOCKED_SITES,
      },
    }),
    readFirecrawlHits,
    SEARCH_TIMEOUT_MS,
  );
}

/**
 * Runs a reverse image search on photo URLs and/or base64 photo contents with Google Cloud Vision web detection.
 *
 * @param photos Photo URLs.
 * @param photoData Base64-encoded photo contents.
 * @return Pages containing matching images, or null if the search failed.
 */
function searchByPhotos(
  photos: readonly string[],
  photoData: readonly string[] = [],
): Promise<SearchHit[] | null> {
  const requests = [
    ...photos.map((imageUri) => ({
      image: { source: { imageUri } },
      features: [{ type: 'WEB_DETECTION' }],
    })),
    ...photoData.map((content) => ({
      image: { content },
      features: [{ type: 'WEB_DETECTION' }],
    })),
  ].slice(0, MAX_PHOTOS);

  return runApiRequest(
    process.env.GOOGLE_VISION_API_KEY?.trim(),
    (apiKey) => ({
      url: VISION_ANNOTATE_URL,
      headers: { 'X-Goog-Api-Key': apiKey },
      body: { requests },
    }),
    readVisionHits,
    SEARCH_TIMEOUT_MS,
  );
}

/**
 * Finds up to MAX_MATCHES copies of a listing on sites other than Craigslist and image hosts.
 * Searches by address with Firecrawl first, and only runs the Google Cloud Vision
 * photo search when the address search found fewer than MAX_MATCHES copies.
 *
 * @param input Listing address, photo URLs, and the listing's own URL.
 * @return Up to MAX_MATCHES matches and the searches that failed.
 * @throws ZodError if the input is invalid.
 */
export async function findListingCopies(input: ListingSearchInput): Promise<ListingSearchResult> {
  const { address, photos, photoData, excludeUrl } = ListingSearchInputSchema.parse(input);
  const parsedExcludeUrl = excludeUrl ? parseHttpUrl(excludeUrl) : null;
  const excludeKey = parsedExcludeUrl ? normalizeUrl(parsedExcludeUrl) : null;

  // Map keeps insertion order, so address matches stay ahead of photo matches.
  const collected = new Map<string, CollectedMatch>();
  const failedSources: SearchSource[] = [];

  const addHits = (hits: readonly SearchHit[], source: SearchSource): void => {
    for (const hit of hits) {
      const url = parseHttpUrl(hit.url);
      if (!url) {
        continue;
      }
      const site = siteFor(url);
      const key = normalizeUrl(url);
      if (!site || key === excludeKey) {
        continue;
      }
      const existing = collected.get(key);
      if (existing) {
        if (!existing.matchedBy.includes(source)) {
          existing.matchedBy.push(source);
        }
      } else if (collected.size < MAX_MATCHES) {
        collected.set(key, { url: hit.url, site, title: hit.title, matchedBy: [source] });
      }
    }
  };

  if (address) {
    const addressHits = await searchByAddress(address);
    if (addressHits) {
      addHits(addressHits, 'address');
    } else {
      failedSources.push('address');
    }
  }

  if ((photos.length > 0 || photoData.length > 0) && collected.size < MAX_MATCHES) {
    const photoHits = await searchByPhotos(photos, photoData);
    if (photoHits) {
      addHits(photoHits, 'photo');
    } else {
      failedSources.push('photo');
    }
  }

  return {
    matches: [...collected.values()].map((match) => ({
      ...match,
      matchedBy: [...match.matchedBy],
    })),
    failedSources,
  };
}

/** Shape of an evaluation request accepted by {@link listingSearch}. */
const OrchestratedSearchInputSchema = z.object({
  listingUrl: z.string().trim().nullish(),
  location: z.string().trim().min(1),
  rent: z.number().positive().finite(),
  bedrooms: z.enum(['room', 'studio', '1', '2', '3', '4+']),
  contactPhone: z.string().trim().nullish(),
  photos: z.array(httpUrl()).max(MAX_PHOTOS).nullish(),
  photoData: z.array(z.string().trim().min(1)).max(MAX_PHOTOS).nullish(),
});

/**
 * Searches for copies of a listing across other platforms and compares rent/contact details.
 * When called without evaluation input, returns a skipped result.
 *
 * @param input Evaluation request from the orchestrator.
 * @return Duplicate listing search and comparison result.
 */
export async function listingSearch(input?: unknown): Promise<ListingSearchResult> {
  const parsed = OrchestratedSearchInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      status: 'skipped',
      flag: null,
      message: 'Listing details insufficient for duplicate search; check skipped.',
      matches: [],
      failedSources: [],
    };
  }

  const parsedExcludeUrl = httpUrl().safeParse(parsed.data.listingUrl);
  const searchResult = await findListingCopies({
    address: parsed.data.location,
    photos: parsed.data.photos ?? [],
    photoData: parsed.data.photoData ?? [],
    ...(parsedExcludeUrl.success ? { excludeUrl: parsedExcludeUrl.data } : {}),
  });
  const { checkListingCopies } = await import('./listingCompare.service.js');
  return checkListingCopies(
    {
      rent: parsed.data.rent,
      bedrooms: parsed.data.bedrooms,
      phone: parsed.data.contactPhone ?? null,
    },
    searchResult,
  );
}
