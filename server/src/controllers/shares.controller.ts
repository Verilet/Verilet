import type { Request, Response } from 'express';
import type { SharedResult } from '../schemas/sharedResult.schema.js';
import { createSharedResult, getSharedResult } from '../services/sharedResults.service.js';

/** The answer for a share ID that doesn't exist, has expired or is malformed. */
const NOT_FOUND = { success: false, error: "We couldn't find that shared result." };

/**
 * POST /api/shares: stores a shared result under a new short ID.
 *
 * @param req The request, with a body already checked by `sharedResultSchema`.
 * @param res The response.
 * @returns 201 with `{ id }`, or 500.
 */
export async function createShare(req: Request, res: Response): Promise<Response> {
  try {
    const data = await createSharedResult(req.body as SharedResult);
    return res.status(201).json({ success: true, data });
  } catch (err) {
    console.error("We couldn't share that result.", err instanceof Error ? err.message : err);
    return res.status(500).json({ success: false, error: "We couldn't share that result." });
  }
}

/**
 * GET /api/shares/:id: a shared result.
 *
 * @param req The request, with the share ID in the path.
 * @param res The response.
 * @returns 200 with the result, 404, or 500.
 */
export async function getShare(req: Request<{ id: string }>, res: Response): Promise<Response> {
  try {
    const data = await getSharedResult(req.params.id);
    if (data === null) {
      return res.status(404).json(NOT_FOUND);
    }
    return res.status(200).json({ success: true, data });
  } catch (err) {
    console.error("We couldn't load that shared result.", err instanceof Error ? err.message : err);
    return res.status(500).json({ success: false, error: "We couldn't load that shared result." });
  }
}
