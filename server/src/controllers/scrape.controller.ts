import { type Request, type Response } from 'express';
import type { ScrapeRequest } from '../schemas/scrape.schema.js';
import { scrapeListing } from '../services/scraper.service.js';

/**
 * Handles POST /api/scrape requests.
 * Scrapes the listing at the validated URL and returns the extracted details, or the scraper's
 * failure envelope when the page couldn't be read.
 *
 * @param req Express request whose body has passed `ScrapeRequestSchema`
 * @param res Express response object
 */
export async function scrapeListingDetails(
  req: Request<unknown, unknown, ScrapeRequest>,
  res: Response,
): Promise<void> {
  const result = await scrapeListing(req.body.url);
  res.status(200).json(result);
}
