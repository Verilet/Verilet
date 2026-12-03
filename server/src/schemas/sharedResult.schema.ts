import { z } from 'zod';
import { BEDROOM_VALUES, MAX_AMOUNT, PAYMENT_VALUES } from './evaluate.schema.js';
import { CHECK_STATUSES } from './savedScan.schema.js';

/** Whether a string is an http or https link, so a shared listing link can't run script. */
function isHttpUrl(value: string): boolean {
  try {
    const { protocol } = new URL(value);
    return protocol === 'http:' || protocol === 'https:';
  } catch {
    return false;
  }
}

/** A deposit or fee: 0 to `MAX_AMOUNT`, or null when the listing didn't say. */
const optionalAmount = z.number().finite().min(0).max(MAX_AMOUNT).nullable();

/**
 * A result someone shares: the same fields the client's share links carry. Strict, so personal
 * details such as `contactPhone` or `landlord` are rejected instead of stored.
 * See docs/specs/shares-api.md.
 */
export const sharedResultSchema = z.strictObject({
  listingUrl: z.string().max(2048).refine(isHttpUrl, 'Must be an http or https link'),
  rent: z.number().finite().positive().max(MAX_AMOUNT),
  bedrooms: z.enum(BEDROOM_VALUES),
  location: z.string().max(200),
  payment: z.enum(PAYMENT_VALUES).nullable(),
  securityDeposit: optionalAmount,
  applicationFee: optionalAmount,
  score: z.number().int().min(0).max(100).nullable(),
  checks: z
    .array(
      z.strictObject({
        id: z.string().max(60),
        title: z.string().max(120),
        detail: z.string().max(1000),
        status: z.enum(CHECK_STATUSES),
      }),
    )
    .min(1)
    .max(20),
  createdAt: z.iso.datetime(),
});

/** A shared result, as `POST /api/shares` accepts it and `GET /api/shares/:id` returns it. */
export type SharedResult = z.infer<typeof sharedResultSchema>;

/** A shared result's ID: 10 letters and digits. */
export const SHARE_ID_PATTERN = /^[A-Za-z0-9]{10}$/;
