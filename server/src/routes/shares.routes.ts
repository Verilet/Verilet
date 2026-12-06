import { Router } from 'express';
import { createShare, getShare } from '../controllers/shares.controller.js';
import { rateLimit } from '../middleware/rateLimit.middleware.js';
import { validateBody } from '../middleware/validate.middleware.js';
import { sharedResultSchema } from '../schemas/sharedResult.schema.js';

/** How many results one address may share in `SHARE_WINDOW_MS`. */
export const SHARE_LIMIT = 30;

/** The window for `SHARE_LIMIT`: 10 minutes. */
export const SHARE_WINDOW_MS = 10 * 60 * 1000;

/** /api/shares: short share links for results. Public. See docs/specs/shares-api.md. */
const router = Router();

router.post(
  '/',
  rateLimit({
    limit: SHARE_LIMIT,
    windowMs: SHARE_WINDOW_MS,
    message: "You've shared a lot of results in a short time. Try again in a few minutes.",
  }),
  validateBody(sharedResultSchema),
  createShare,
);
router.get('/:id', getShare);

export default router;
