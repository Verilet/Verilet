import { Schema, model, type InferSchemaType } from 'mongoose';
import { BEDROOM_VALUES, PAYMENT_VALUES } from '../schemas/evaluate.schema.js';
import { CHECK_STATUSES } from '../schemas/savedScan.schema.js';

/** How long a shared result is kept, in seconds: 90 days. */
export const SHARE_TTL_SECONDS = 90 * 24 * 60 * 60;

/** One line of a shared result. Stored inside it, without its own ID. */
const sharedCheckSchema = new Schema(
  {
    id: { type: String, required: true },
    title: { type: String, required: true },
    detail: { type: String, default: '' },
    status: { type: String, enum: CHECK_STATUSES, required: true },
  },
  { _id: false },
);

/** A result someone shared. The `_id` is the short ID in the share link. */
const sharedResultSchema = new Schema(
  {
    _id: { type: String, required: true },
    listingUrl: { type: String, required: true },
    rent: { type: Number, required: true },
    bedrooms: { type: String, enum: BEDROOM_VALUES, required: true },
    location: { type: String, default: '' },
    payment: { type: String, enum: [...PAYMENT_VALUES, null], default: null },
    securityDeposit: { type: Number, default: null },
    applicationFee: { type: Number, default: null },
    score: { type: Number, default: null },
    checks: { type: [sharedCheckSchema], default: [] },
    // When the listing was checked, shown on the shared page as "Checked Nov 20, 2026".
    checkedAt: { type: Date, required: true },
    // When it was shared. MongoDB deletes the result this long after.
    sharedAt: { type: Date, default: Date.now, expires: SHARE_TTL_SECONDS },
  },
  { versionKey: false },
);

/** A shared result as stored. */
export type SharedResultDocument = InferSchemaType<typeof sharedResultSchema>;

/** The `SharedResult` model, stored in the `sharedresults` collection. */
export const SharedResultModel = model('SharedResult', sharedResultSchema);
