import { Router } from 'express';
import { scrapeListingDetails } from '../controllers/scrape.controller.js';
import { validateBody } from '../middleware/validate.middleware.js';
import { ScrapeRequestSchema } from '../schemas/scrape.schema.js';

const router = Router();

/**
 * POST /api/scrape
 * Validates the listing URL, invokes the scraping engine, and returns the extracted property
 * details or failure envelope.
 */
router.post('/', validateBody(ScrapeRequestSchema), scrapeListingDetails);

export default router;
