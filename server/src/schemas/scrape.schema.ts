import { z } from 'zod';
import { parseHttpUrl } from '../utils/url.js';

/** Hostnames the scraper must never fetch, so a listing link can't reach this server or its host. */
const BLOCKED_HOSTNAMES = new Set([
  'localhost',
  '127.0.0.1',
  '0.0.0.0',
  '169.254.169.254',
  '[::1]',
]);

/** Error message returned for any listing URL the scraper won't fetch. */
export const INVALID_LISTING_URL = 'Invalid listing URL';

/**
 * Checks that a string is an HTTP or HTTPS URL that doesn't point at a loopback, link-local, or
 * internal host.
 *
 * @param value Candidate listing URL.
 * @returns True when the scraper may fetch the URL.
 */
function isScrapableUrl(value: string): boolean {
  const parsed = parseHttpUrl(value);
  if (!parsed) {
    return false;
  }
  const hostname = parsed.hostname.toLowerCase();
  return !(
    BLOCKED_HOSTNAMES.has(hostname) ||
    hostname.endsWith('.local') ||
    hostname.endsWith('.internal')
  );
}

/** Zod schema validating the `POST /api/scrape` request body. */
export const ScrapeRequestSchema = z.object({
  /** Listing page to scrape: a public HTTP or HTTPS URL. */
  url: z.string({ error: INVALID_LISTING_URL }).trim().refine(isScrapableUrl, INVALID_LISTING_URL),
});

/** Validated `POST /api/scrape` request body. */
export type ScrapeRequest = z.infer<typeof ScrapeRequestSchema>;
