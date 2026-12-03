import { randomInt } from 'node:crypto';
import { SharedResultModel, type SharedResultDocument } from '../models/sharedResult.model.js';
import { SHARE_ID_PATTERN, type SharedResult } from '../schemas/sharedResult.schema.js';

/** The characters a share ID is made of. */
const ID_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

/** How long a share ID is. */
const ID_LENGTH = 10;

/** How many times to pick a new ID when one is already taken. */
const MAX_ID_ATTEMPTS = 3;

/** MongoDB's error code for a duplicate key, here a share ID that is already taken. */
const DUPLICATE_KEY = 11000;

/**
 * Makes a random share ID.
 *
 * @returns 10 random letters and digits.
 */
export function newShareId(): string {
  let id = '';
  for (let i = 0; i < ID_LENGTH; i += 1) {
    id += ID_ALPHABET[randomInt(ID_ALPHABET.length)];
  }
  return id;
}

/**
 * Whether an error is MongoDB saying the ID is already taken.
 *
 * @param err What was thrown.
 * @returns True for a duplicate key error.
 */
function isDuplicateKey(err: unknown): boolean {
  return typeof err === 'object' && err !== null && 'code' in err && err.code === DUPLICATE_KEY;
}

/**
 * Turns a stored shared result into the API shape.
 *
 * @param doc The stored result.
 * @returns The result as the API returns it.
 */
function toResponse(doc: SharedResultDocument): SharedResult {
  return {
    listingUrl: doc.listingUrl,
    rent: doc.rent,
    bedrooms: doc.bedrooms,
    location: doc.location,
    payment: doc.payment ?? null,
    securityDeposit: doc.securityDeposit ?? null,
    applicationFee: doc.applicationFee ?? null,
    score: doc.score ?? null,
    checks: doc.checks.map(({ id, title, detail, status }) => ({ id, title, detail, status })),
    createdAt: new Date(doc.checkedAt).toISOString(),
  };
}

/**
 * Stores a shared result under a new random ID.
 *
 * @param result The validated result.
 * @returns The new ID, for the share link.
 * @throws When the database fails, or every ID tried was taken.
 */
export async function createSharedResult(result: SharedResult): Promise<{ id: string }> {
  const { createdAt, ...fields } = result;
  for (let attempt = 1; ; attempt += 1) {
    const id = newShareId();
    try {
      await SharedResultModel.create({ _id: id, ...fields, checkedAt: new Date(createdAt) });
      return { id };
    } catch (err) {
      if (!isDuplicateKey(err) || attempt >= MAX_ID_ATTEMPTS) {
        throw err;
      }
    }
  }
}

/**
 * Finds a shared result.
 *
 * @param id The ID from the share link.
 * @returns The result, or null when the ID is malformed, unknown or expired.
 */
export async function getSharedResult(id: string): Promise<SharedResult | null> {
  if (!SHARE_ID_PATTERN.test(id)) {
    return null;
  }
  const doc = await SharedResultModel.findById(id).lean<SharedResultDocument>();
  return doc ? toResponse(doc) : null;
}
