import { RATING_LABEL } from './risk';
import { scanTitle } from './format';
import { sharePathFor } from './shareLink';
import { createShortSharePath } from '../services/shareService';
import type { ScanResult } from '../types';

/** How a share went: sent through the share sheet, copied, closed without sharing, or failed. */
export type ShareOutcome = 'shared' | 'copied' | 'cancelled' | 'failed';

/** How the most recent share went, shown on that scan's share button for a moment. */
export interface ShareStatus {
  /** The scan that was shared. */
  id: string;
  /** How it went. A closed share sheet is never shown, so it isn't one of these. */
  outcome: Exclude<ShareOutcome, 'cancelled'>;
}

/** What a share button says after each outcome. */
const OUTCOME_LABEL: Record<ShareStatus['outcome'], string> = {
  shared: 'Shared',
  copied: 'Copied',
  failed: "Couldn't share",
};

/**
 * The text of a scan's share button: its usual label, or how the last share of that scan went.
 *
 * @param scanId The scan the button shares.
 * @param status The most recent share, if any.
 * @param idleLabel The button's usual text, e.g. "Share result".
 * @returns The usual text, "Shared", "Copied" or "Couldn't share".
 */
export function shareButtonLabel(
  scanId: string,
  status: ShareStatus | null,
  idleLabel: string,
): string {
  if (status?.id !== scanId) {
    return idleLabel;
  }
  return OUTCOME_LABEL[status.outcome];
}

/**
 * Builds a one-line text summary of a scan.
 *
 * @param scan The scan to summarise.
 * @returns e.g. "Verilet: HIGH RISK (82/100) · 2 bed · $1,200 · Santa Cruz, CA".
 */
export function shareText(scan: ScanResult): string {
  const rating = RATING_LABEL[scan.rating];
  const scorePart = scan.score !== null ? ` (${scan.score}/100)` : '';
  return `Verilet: ${rating}${scorePart} · ${scanTitle(scan)}`;
}

/**
 * The full share link for a scan, on this site. The result is stored on the server so the link is
 * short; if the server can't be reached, the link carries the result itself instead, which is
 * longer but still works.
 *
 * @param scan The scan to share.
 * @returns e.g. "https://verilet.vercel.app/s/k7Qx2mPa9Z", or ".../shared/z.q1Yq..." without
 *   the server.
 */
export async function shareUrlFor(scan: ScanResult): Promise<string> {
  let path: string;
  try {
    path = await createShortSharePath(scan);
  } catch {
    path = await sharePathFor(scan);
  }
  return `${window.location.origin}${path}`;
}

/**
 * Whether an error means the student closed the share sheet on purpose.
 *
 * @param err What `navigator.share` rejected with, usually a `DOMException`, which isn't always an
 *   `Error` subclass.
 * @returns True for an `AbortError`.
 */
function isCancelled(err: unknown): boolean {
  return typeof err === 'object' && err !== null && 'name' in err && err.name === 'AbortError';
}

/**
 * Shares a scan's result. Uses the device's share sheet when there is one; otherwise, or if the
 * share sheet fails, copies the summary and the link. Never throws.
 *
 * @param scan The scan to share.
 * @returns How it went.
 */
export async function shareScan(scan: ScanResult): Promise<ShareOutcome> {
  const text = shareText(scan);
  let url: string;
  try {
    url = await shareUrlFor(scan);
  } catch {
    return 'failed';
  }

  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({ title: 'Verilet result', text, url });
      return 'shared';
    } catch (err) {
      if (isCancelled(err)) {
        return 'cancelled';
      }
      // Some browsers have a share sheet that refuses certain links; fall back to copying.
    }
  }

  try {
    await navigator.clipboard.writeText(`${text}\n${url}`);
    return 'copied';
  } catch {
    return 'failed';
  }
}
