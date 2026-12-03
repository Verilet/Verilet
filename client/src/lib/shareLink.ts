import { z } from 'zod';
import { BEDROOM_VALUES, CHECK_STATUS_VALUES, PAYMENT_VALUES, type ScanResult } from '../types';

/** Where shared results open. */
const SHARED_PATH = '/shared/';

/**
 * Whether a string is an http or https link, so a shared listing link can't run script.
 *
 * @param value The text to test.
 * @returns True for an http(s) URL.
 */
function isHttpUrl(value: string): boolean {
  try {
    const { protocol } = new URL(value);
    return protocol === 'http:' || protocol === 'https:';
  } catch {
    return false;
  }
}

/** A deposit or fee in a shared result: 0 or more, or null when the listing didn't say. */
const optionalAmount = z.number().finite().min(0).nullable();

/**
 * The part of a scan that goes into a share link. The contact phone, landlord name, description,
 * photos and ID are left out, so a link never carries personal details.
 */
export const sharedScanSchema = z.strictObject({
  listingUrl: z.string().max(2048).refine(isHttpUrl),
  rent: z.number().finite().positive(),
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
        status: z.enum(CHECK_STATUS_VALUES),
      }),
    )
    .min(1)
    .max(20),
  createdAt: z.iso.datetime(),
});

/** A result as a share link carries it. */
export type SharedScan = z.infer<typeof sharedScanSchema>;

/** Router state that opens the form with a shared listing's link already filled in. */
export interface CheckListingState {
  /** The listing link to fill in. */
  prefillListingUrl: string;
}

/** What `/check` accepts as a link to fill in: an http(s) link of reasonable length. */
const checkListingStateSchema = z.object({
  prefillListingUrl: z.string().max(2048).refine(isHttpUrl),
});

/**
 * Builds the router state that opens `/check` with a shared listing's link filled in, so the
 * person can run the real check instead of trusting the shared result.
 *
 * @param scan The shared result.
 * @returns The state to pass to the link to `/check`.
 */
export function checkListingStateFor(scan: SharedScan): CheckListingState {
  return { prefillListingUrl: scan.listingUrl };
}

/**
 * Reads the listing link to fill in from the router state `/check` was opened with.
 *
 * @param state The router state, from any page.
 * @returns The link, or an empty string when there isn't a valid one.
 */
export function readPrefilledListingUrl(state: unknown): string {
  const result = checkListingStateSchema.safeParse(state);
  return result.success ? result.data.prefillListingUrl : '';
}

/**
 * Picks the shareable fields of a scan.
 *
 * @param scan The scan to share.
 * @returns Only the fields a share link may carry.
 */
export function shareableFields(scan: ScanResult): SharedScan {
  return {
    listingUrl: scan.listingUrl,
    rent: scan.rent,
    bedrooms: scan.bedrooms,
    location: scan.location,
    payment: scan.payment,
    securityDeposit: scan.securityDeposit,
    applicationFee: scan.applicationFee,
    score: scan.score,
    checks: scan.checks.map(({ id, title, detail, status }) => ({ id, title, detail, status })),
    createdAt: scan.createdAt,
  };
}

/** Marks share data that was compressed before encoding. Links without it are the older format. */
const COMPRESSED_PREFIX = 'z.';

/** The most a share link may expand to when decompressed, so a crafted link can't eat memory. */
const MAX_SHARED_BYTES = 64 * 1024;

/**
 * Encodes bytes as URL-safe base64: `-` and `_` instead of `+` and `/`, with no `=` padding.
 *
 * @param bytes The bytes to encode.
 * @returns The encoded text.
 */
function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/**
 * Decodes URL-safe base64 back into bytes.
 *
 * @param data The encoded text.
 * @returns The bytes, or null when it isn't URL-safe base64.
 */
function fromBase64Url(data: string): Uint8Array | null {
  if (!/^[A-Za-z0-9_-]+$/.test(data)) {
    return null;
  }
  try {
    const binary = atob(data.replace(/-/g, '+').replace(/_/g, '/'));
    return Uint8Array.from(binary, (char) => char.charCodeAt(0));
  } catch {
    return null;
  }
}

/**
 * Runs bytes through a compression or decompression stream.
 *
 * @param bytes The input.
 * @param stream A `CompressionStream` or `DecompressionStream`.
 * @returns The output, or null when the stream fails (bad data) or the output passes
 *   `MAX_SHARED_BYTES`.
 */
async function pipeThrough(
  bytes: Uint8Array,
  stream: CompressionStream | DecompressionStream,
): Promise<Uint8Array | null> {
  const writer = stream.writable.getWriter();
  // Errors surface on the reader below, so the writer's own promises only need to be handled.
  writer.write(bytes as Uint8Array<ArrayBuffer>).catch(() => undefined);
  writer.close().catch(() => undefined);

  const reader = stream.readable.getReader();
  const chunks: Uint8Array[] = [];
  let length = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }
      length += value.length;
      if (length > MAX_SHARED_BYTES) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
  } catch {
    return null;
  }

  const output = new Uint8Array(length);
  let offset = 0;
  for (const chunk of chunks) {
    output.set(chunk, offset);
    offset += chunk.length;
  }
  return output;
}

/**
 * Builds the path of a link that opens a read-only copy of a scan's result. The result is
 * compressed before it is encoded, which keeps a typical link under 1,000 characters.
 *
 * @param scan The scan to share.
 * @returns e.g. `/shared/z.q1YqyUzOLk...`.
 */
export async function sharePathFor(scan: ScanResult): Promise<string> {
  const json = new TextEncoder().encode(JSON.stringify(shareableFields(scan)));
  const compressed = await pipeThrough(json, new CompressionStream('deflate-raw'));
  if (compressed === null) {
    throw new Error('Could not compress the shared result');
  }
  return `${SHARED_PATH}${COMPRESSED_PREFIX}${toBase64Url(compressed)}`;
}

/**
 * Reads the result a share link carries, in the compressed format or the older uncompressed
 * one, so links shared before compression still open. Never rejects.
 *
 * @param data The part of the link after `/shared/`.
 * @returns The shared result, or null when the link is broken or has been edited into something
 *   that isn't a valid result.
 */
export async function readSharedScan(data: string): Promise<SharedScan | null> {
  const compressed = data.startsWith(COMPRESSED_PREFIX);
  let bytes = fromBase64Url(compressed ? data.slice(COMPRESSED_PREFIX.length) : data);
  if (bytes !== null && compressed) {
    bytes = await pipeThrough(bytes, new DecompressionStream('deflate-raw'));
  }
  if (bytes === null || bytes.length > MAX_SHARED_BYTES) {
    return null;
  }

  let json: unknown;
  try {
    json = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
  } catch {
    return null;
  }
  const result = sharedScanSchema.safeParse(json);
  return result.success ? result.data : null;
}
