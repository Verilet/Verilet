import { z } from 'zod';
import { EvaluateRequestSchema } from './evaluate.schema.js';

/** How one check on a scan came out, as the scoring engine reports it. */
export const CHECK_STATUSES = ['FLAG', 'UNKNOWN', 'OK', 'SKIPPED'] as const;

/** The most checks one scan can hold. */
const MAX_CHECKS = 20;

/** One line of a scan's result, such as the payment method check. */
export const scanCheckSchema = z.strictObject({
  id: z.string().trim().min(1).max(60),
  title: z.string().trim().min(1).max(120),
  detail: z.string().trim().max(1000),
  status: z.enum(CHECK_STATUSES),
  /** Points this check added to the score, when the scoring engine reports it. */
  scoreImpact: z.number().finite().optional(),
  /** What triggered the finding, when there is something to quote. */
  evidence: z.string().max(1000).nullable().optional(),
});

/**
 * A scan to save: the listing, using the same field rules as `/api/evaluate` so anything that
 * can be evaluated can be saved, plus the photo count and the result it was given. The server
 * stores the scan as it was evaluated and doesn't score it. Unknown fields such as `userId` are
 * rejected.
 *
 * Fields the evaluate schema lets be left out are stored one way: missing text becomes `''`, and
 * a missing payment method, deposit or fee becomes `null`. See docs/specs/scans-api.md.
 */
export const saveScanRequestSchema = z
  .strictObject({
    ...EvaluateRequestSchema.shape,
    photoCount: z.number().int().min(0).max(10).default(0),
    /** 0 (low risk) to 100 (high risk), or null when there wasn't enough data to score. */
    score: z.number().int().min(0).max(100).nullable(),
    checks: z.array(scanCheckSchema).max(MAX_CHECKS),
  })
  .transform((scan) => ({
    ...scan,
    listingUrl: scan.listingUrl ?? '',
    landlord: scan.landlord ?? '',
    contactPhone: scan.contactPhone ?? '',
    description: scan.description ?? '',
    payment: scan.payment ?? null,
    securityDeposit: scan.securityDeposit ?? null,
    applicationFee: scan.applicationFee ?? null,
  }));

/** A scan to save, after validation and normalizing. */
export type SaveScanRequest = z.output<typeof saveScanRequestSchema>;

/** One line of a scan's result. */
export type ScanCheck = z.infer<typeof scanCheckSchema>;

/** A saved scan as the API returns it. The owner's user ID is never included. */
export interface SavedScanResponse extends SaveScanRequest {
  /** The scan's ID: a MongoDB ObjectId as a string. */
  id: string;
  /** When it was saved, as an ISO timestamp. */
  createdAt: string;
}
