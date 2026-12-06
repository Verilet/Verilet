import { describe, expect, it } from 'vitest';
import { readSharedScan, sharePathFor, type SharedScan } from '../src/lib/shareLink';
import type { ScanResult } from '../src/types';

/** The scoring engine's nine checks, with details as long as the real messages. */
const CHECKS: ScanResult['checks'] = [
  [
    'price',
    'Price Baseline Comparison',
    'Rent is 42% below the Santa Cruz median for a 2 bedroom, which is a common sign of a listing that is too good to be true.',
  ],
  [
    'securityDeposit',
    'Security Deposit Legal Cap',
    'The $3,700 deposit is within California’s limit of one month’s rent for most landlords.',
  ],
  [
    'applicationFee',
    'Application Screening Fee Cap',
    'The $45 application fee is under the $65 limit set by California Civil Code § 1950.6.',
  ],
  [
    'untraceablePayment',
    'Payment Method Security',
    'The landlord asks for payment through Zelle or Venmo before a tour, which is hard to get back if it is a scam.',
  ],
  [
    'gisQuery',
    'County GIS Property Records',
    'Address could not be verified in Santa Cruz County records. Please double-check that the address was entered correctly.',
  ],
  [
    'landUse',
    'Zoning and Land Use Compliance',
    'Zoning and land use check skipped because the address was not found in county records.',
  ],
  [
    'contactPhone',
    'Contact Phone Verification',
    'The phone number is a VoIP number, which scammers often use because it is easy to get and hard to trace.',
  ],
  [
    'agencyStanding',
    'Rental Agency Business Registry',
    'No rental agency was named in the listing, so there was no business registration to check.',
  ],
  [
    'listingSearch',
    'Cross-Platform Duplicate Detection',
    'The same photos and description appear on 3 other listing sites with different contact details.',
  ],
].map(([id, title, detail], index) => ({
  id,
  title,
  detail,
  status: index % 2 === 0 ? 'FLAG' : 'OK',
  scoreImpact: 0,
  evidence: null,
}));

/** A full result, with a long listing link like the ones copied from listing sites. */
const SCAN: ScanResult = {
  id: 'scan-1',
  createdAt: '2026-12-02T18:30:00.000Z',
  listingUrl:
    'https://www.zillow.com/homedetails/530-High-St-Santa-Cruz-CA-95060/12345678_zpid/?utm_source=share&utm_medium=copy&utm_campaign=homedetails',
  rent: 1850,
  bedrooms: '2',
  location: '530 High St, Santa Cruz, CA 95060',
  landlord: 'Pat Landlord',
  payment: 'zelle-venmo',
  securityDeposit: 3700,
  applicationFee: 45,
  contactPhone: '831-555-0199',
  description: '',
  photos: [],
  score: 62,
  rating: 'MEDIUM',
  checks: CHECKS,
};

/**
 * Encodes bytes as URL-safe base64, the way share links do.
 *
 * @param bytes The bytes.
 * @returns The encoded text.
 */
function base64Url(bytes: Uint8Array): string {
  const binary = String.fromCharCode(...bytes);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/**
 * Compresses text the way share links do, for building links by hand.
 *
 * @param text The text.
 * @returns The compressed bytes.
 */
async function deflate(text: string): Promise<Uint8Array> {
  const stream = new CompressionStream('deflate-raw');
  const writer = stream.writable.getWriter();
  void writer.write(new TextEncoder().encode(text));
  void writer.close();
  const reader = stream.readable.getReader();
  const chunks: number[] = [];
  for (;;) {
    const { done, value } = await reader.read();
    if (done) {
      return Uint8Array.from(chunks);
    }
    chunks.push(...value);
  }
}

/** What a share link carries for `SCAN`. */
const SHARED: SharedScan = {
  listingUrl: SCAN.listingUrl,
  rent: SCAN.rent,
  bedrooms: SCAN.bedrooms,
  location: SCAN.location,
  payment: SCAN.payment,
  securityDeposit: SCAN.securityDeposit,
  applicationFee: SCAN.applicationFee,
  score: SCAN.score,
  checks: SCAN.checks.map(({ id, title, detail, status }) => ({ id, title, detail, status })),
  createdAt: SCAN.createdAt,
};

describe('share link size', () => {
  it('keeps a full nine-check result well under 2,000 characters', async () => {
    const link = `https://verilet.vercel.app${await sharePathFor(SCAN)}`;
    const uncompressed = `https://verilet.vercel.app/shared/${base64Url(
      new TextEncoder().encode(JSON.stringify(SHARED)),
    )}`;

    expect(uncompressed.length).toBeGreaterThan(2000);
    expect(link.length).toBeLessThan(1500);
    expect(await readSharedScan(link.slice('https://verilet.vercel.app/shared/'.length))).toEqual(
      SHARED,
    );
  });

  it('still opens links shared before compression', async () => {
    const oldData = base64Url(new TextEncoder().encode(JSON.stringify(SHARED)));

    expect(await readSharedScan(oldData)).toEqual(SHARED);
  });

  it('rejects a compressed link whose data is not valid compressed data', async () => {
    expect(await readSharedScan('z.AAAAAAAA')).toBeNull();
    expect(await readSharedScan('z.')).toBeNull();
    expect(await readSharedScan('z.not base64!')).toBeNull();
  });

  it('rejects a compressed link that expands past 64 KiB, even when the result is valid', async () => {
    // Spaces between JSON tokens are allowed, so this is a valid result that only the size limit
    // can turn away.
    const json = JSON.stringify(SHARED);
    const padded = `{${' '.repeat(64 * 1024)}${json.slice(1)}`;
    const fits = `{${' '.repeat(60 * 1024)}${json.slice(1)}`;

    expect(await readSharedScan(`z.${base64Url(await deflate(fits))}`)).toEqual(SHARED);
    expect(await readSharedScan(`z.${base64Url(await deflate(padded))}`)).toBeNull();
  });
});
