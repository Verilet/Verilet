import { z } from 'zod';
import { ApiError, getJson, postJson } from '../lib/api';
import { shareableFields, sharedScanSchema, type SharedScan } from '../lib/shareLink';
import type { ScanResult } from '../types';

/** Where short share links open. */
export const SHORT_SHARE_PATH = '/s/';

/** How long to wait for the server when sharing, so the share sheet still opens promptly. */
export const SHARE_TIMEOUT_MS = 4_000;

/** A share ID from the server: 10 letters and digits. */
const shareIdSchema = z.string().regex(/^[A-Za-z0-9]{10}$/);

/** The answer to `POST /api/shares`. */
const createShareResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({ id: shareIdSchema }),
});

/** The answer to `GET /api/shares/:id`. */
const sharedResultResponseSchema = z.object({
  success: z.literal(true),
  data: sharedScanSchema,
});

/**
 * Stores a scan's shareable fields on the server and builds a short link to them. See
 * docs/specs/shares-api.md.
 *
 * @param scan The scan to share.
 * @returns The link's path, e.g. `/s/k7Qx2mPa9Z`.
 * @throws When the server can't be reached or doesn't answer with an ID.
 */
export async function createShortSharePath(scan: ScanResult): Promise<string> {
  const { data } = await postJson(
    '/api/shares',
    shareableFields(scan),
    createShareResponseSchema,
    SHARE_TIMEOUT_MS,
  );
  return `${SHORT_SHARE_PATH}${data.id}`;
}

/**
 * Loads a result shared with a short link.
 *
 * @param id The ID in the link, after `/s/`.
 * @returns The shared result, or null when the ID is malformed, unknown or expired.
 * @throws When the server can't be reached or fails, so the page can say to try again.
 */
export async function fetchSharedResult(id: string): Promise<SharedScan | null> {
  if (!shareIdSchema.safeParse(id).success) {
    return null;
  }
  try {
    const { data } = await getJson(
      `/api/shares/${encodeURIComponent(id)}`,
      sharedResultResponseSchema,
    );
    return data;
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) {
      return null;
    }
    throw err;
  }
}
