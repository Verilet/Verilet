import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App';
import { shareUrlFor } from '../src/lib/share';
import { readSharedScan } from '../src/lib/shareLink';
import type { ScanResult } from '../src/types';

/** A scan with personal details filled in, so the tests can check none of them are sent. */
const SCAN: ScanResult = {
  id: 'scan-secret-id',
  createdAt: '2026-11-20T18:30:00.000Z',
  listingUrl: 'https://example.com/listing/42',
  rent: 1200,
  bedrooms: '2',
  location: 'Santa Cruz, CA',
  landlord: 'Pat Landlord',
  payment: 'gift-card',
  securityDeposit: 2400,
  applicationFee: null,
  contactPhone: '831-555-0199',
  description: 'Text me at my private number for a tour.',
  photos: [],
  score: 82,
  rating: 'HIGH',
  checks: [
    {
      id: 'payment',
      title: 'Payment method',
      detail: 'Landlord asks for payment by gift card',
      status: 'FLAG',
      scoreImpact: 30,
      evidence: 'gift card',
    },
  ],
};

/** What the server stores and sends back for `SCAN`. */
const SHARED = {
  listingUrl: SCAN.listingUrl,
  rent: SCAN.rent,
  bedrooms: SCAN.bedrooms,
  location: SCAN.location,
  payment: SCAN.payment,
  securityDeposit: SCAN.securityDeposit,
  applicationFee: SCAN.applicationFee,
  score: SCAN.score,
  checks: [
    {
      id: 'payment',
      title: 'Payment method',
      detail: 'Landlord asks for payment by gift card',
      status: 'FLAG',
    },
  ],
  createdAt: SCAN.createdAt,
};

/**
 * A JSON answer from the server.
 *
 * @param status The HTTP status.
 * @param body The JSON body.
 * @returns The response.
 */
function answer(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

/**
 * Replaces `fetch` for one test.
 *
 * @param impl What each request gives back.
 * @returns The stand-in, to check the requests it got.
 */
function stubFetch(impl: (url: string, init?: RequestInit) => Promise<Response>) {
  const fetchMock = vi.fn(impl);
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

/**
 * Renders the app at a page.
 *
 * @param path The page to open.
 */
function renderAt(path: string): void {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App loggedIn={false} />
    </MemoryRouter>,
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('short share links', () => {
  it('stores the result on the server and gives a short /s/ link', async () => {
    const fetchMock = stubFetch(async () =>
      answer(201, { success: true, data: { id: 'k7Qx2mPa9Z' } }),
    );

    const url = await shareUrlFor(SCAN);

    expect(url).toBe(`${window.location.origin}/s/k7Qx2mPa9Z`);
    const [path, init] = fetchMock.mock.calls[0];
    expect(path).toMatch(/\/api\/shares$/);
    expect(init?.method).toBe('POST');
    const sent = JSON.parse(String(init?.body));
    expect(sent).toEqual(SHARED);
    expect(JSON.stringify(sent)).not.toMatch(/Pat Landlord|831-555-0199|private number/);
  });

  it.each([
    ['cannot be reached', async () => Promise.reject(new TypeError('Failed to fetch'))],
    ['answers with an error', async () => answer(500, { success: false, error: 'down' })],
    ['answers without an ID', async () => answer(201, { success: true, data: {} })],
  ])('falls back to a link that carries the result when the server %s', async (_name, impl) => {
    stubFetch(impl);

    const url = await shareUrlFor(SCAN);

    const prefix = `${window.location.origin}/shared/`;
    expect(url.startsWith(`${prefix}z.`)).toBe(true);
    expect(await readSharedScan(url.slice(prefix.length))).toEqual(SHARED);
  });

  it('opens a short link with the result from the server', async () => {
    const fetchMock = stubFetch(async () => answer(200, { success: true, data: SHARED }));

    renderAt('/s/k7Qx2mPa9Z');

    expect(await screen.findByRole('meter', { name: 'Risk score' })).toHaveAttribute(
      'aria-valuenow',
      '82',
    );
    expect(screen.getByText('Landlord asks for payment by gift card')).toBeInTheDocument();
    expect(String(fetchMock.mock.calls[0][0])).toMatch(/\/api\/shares\/k7Qx2mPa9Z$/);
  });

  it('says a short link does not work when the server has no such result', async () => {
    stubFetch(async () => answer(404, { success: false, error: 'not found' }));

    renderAt('/s/AbCdEfGh12');

    expect(
      await screen.findByRole('heading', { level: 1, name: 'This share link doesn’t work' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/may have expired/)).toBeInTheDocument();
  });

  it('says a malformed short link does not work without asking the server', async () => {
    const fetchMock = stubFetch(async () => answer(200, { success: true, data: SHARED }));

    renderAt('/s/not-an-id');

    expect(
      await screen.findByRole('heading', { level: 1, name: 'This share link doesn’t work' }),
    ).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('offers to try again when the server cannot be reached, and loads on retry', async () => {
    const fetchMock = stubFetch(async () => Promise.reject(new TypeError('Failed to fetch')));

    renderAt('/s/k7Qx2mPa9Z');

    expect(
      await screen.findByRole('heading', { level: 1, name: 'We couldn’t load this result' }),
    ).toBeInTheDocument();

    fetchMock.mockImplementation(async () => answer(200, { success: true, data: SHARED }));
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByRole('meter', { name: 'Risk score' })).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
