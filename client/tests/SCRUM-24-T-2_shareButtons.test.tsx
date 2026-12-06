import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
  type RenderResult,
} from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App';
import { shareText } from '../src/lib/share';
import { readSharedScan } from '../src/lib/shareLink';
import type { ScanResult } from '../src/types';

/** A checked scan to share. */
const SCAN: ScanResult = {
  id: 'scan-1',
  createdAt: '2026-11-20T18:30:00.000Z',
  listingUrl: 'https://example.com/listing/42',
  rent: 1200,
  bedrooms: '2',
  location: 'Santa Cruz, CA',
  landlord: 'Pat Landlord',
  payment: 'gift-card',
  securityDeposit: null,
  applicationFee: null,
  contactPhone: '831-555-0199',
  description: '',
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

/** The navigator properties a test replaced, so they can be put back. */
const replaced: string[] = [];

/**
 * Replaces a property of `navigator` for one test.
 *
 * @param name The property, e.g. `share` or `clipboard`.
 * @param value What it should be; undefined removes it.
 */
function setNavigator(name: 'share' | 'clipboard', value: unknown): void {
  Object.defineProperty(navigator, name, { configurable: true, writable: true, value });
  replaced.push(name);
}

// No server in these tests: sharing falls back to links that carry the result.
beforeEach(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => Promise.reject(new TypeError('Failed to fetch'))),
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
  for (const name of replaced.splice(0)) {
    Reflect.deleteProperty(navigator, name);
  }
  vi.useRealTimers();
});

/**
 * Opens a page of the app as a signed-in student who has checked `SCAN`.
 *
 * @param path The page to open.
 * @returns The render result.
 */
function renderAt(path: string): RenderResult {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App loggedIn initialScans={[SCAN]} />
    </MemoryRouter>,
  );
}

/**
 * Presses a button and waits for the share to get as far as the test needs. Building the link
 * takes a few steps (it is compressed), so the share doesn't finish in the same tick as the click.
 *
 * @param button The share button.
 * @param done An assertion that passes once the share has finished.
 */
async function press(button: HTMLElement, done: () => void): Promise<void> {
  fireEvent.click(button);
  await waitFor(done);
}

/**
 * The part of a share link after `/shared/`.
 *
 * @param url A full share link.
 * @returns The link's data.
 */
function dataOf(url: string): string {
  return new URL(url).pathname.slice('/shared/'.length);
}

describe('SCRUM-24-T-2: share buttons', () => {
  it("SCRUM-24-T-2 [Criterion 1] opens the share sheet with the result's link", async () => {
    const share = vi.fn<(data: ShareData) => Promise<void>>(async () => undefined);
    setNavigator('share', share);
    renderAt('/results/scan-1');

    await press(screen.getByRole('button', { name: 'Share result' }), () =>
      expect(screen.getByRole('button', { name: 'Shared' })).toBeInTheDocument(),
    );

    expect(share).toHaveBeenCalledTimes(1);
    const [payload] = share.mock.calls[0];
    expect(payload.title).toBe('Verilet result');
    expect(payload.text).toBe(shareText(SCAN));
    expect(payload.url).toMatch(
      new RegExp(`^${window.location.origin}/shared/z[.][A-Za-z0-9_-]+$`),
    );
    expect(await readSharedScan(dataOf(String(payload.url)))).toMatchObject({
      score: 82,
      location: 'Santa Cruz, CA',
      checks: SCAN.checks.map(({ id, title, detail, status }) => ({ id, title, detail, status })),
    });
    expect(screen.getByRole('button', { name: 'Shared' })).toBeInTheDocument();
  });

  it('SCRUM-24-T-2 [Criterion 2] changes nothing when the share sheet is closed', async () => {
    const share = vi.fn(async () => {
      throw new DOMException('Share canceled', 'AbortError');
    });
    setNavigator('share', share);
    const writeText = vi.fn<(text: string) => Promise<void>>(async () => undefined);
    setNavigator('clipboard', { writeText });
    const { container } = renderAt('/results/scan-1');

    await press(screen.getByRole('button', { name: 'Share result' }), () =>
      expect(share).toHaveBeenCalledTimes(1),
    );
    // Let the closed share sheet's rejection settle before checking that nothing changed.
    await act(async () => {});

    expect(screen.getByRole('button', { name: 'Share result' })).toBeInTheDocument();
    expect(container.querySelector('[aria-live="polite"]')).toHaveTextContent('');
    expect(writeText).not.toHaveBeenCalled();
  });

  it('SCRUM-24-T-2 [Criterion 3] copies the summary and link without a share sheet', async () => {
    const writeText = vi.fn<(text: string) => Promise<void>>(async () => undefined);
    setNavigator('share', undefined);
    setNavigator('clipboard', { writeText });
    renderAt('/results/scan-1');

    await press(screen.getByRole('button', { name: 'Share result' }), () =>
      expect(screen.getByRole('button', { name: 'Copied' })).toBeInTheDocument(),
    );

    expect(writeText).toHaveBeenCalledTimes(1);
    const [copied] = writeText.mock.calls[0];
    const [summary, link] = copied.split('\n');
    expect(summary).toBe(shareText(SCAN));
    expect(await readSharedScan(dataOf(link))).toMatchObject({ score: 82 });
    expect(screen.getByRole('button', { name: 'Copied' })).toBeInTheDocument();
  });

  it("SCRUM-24-T-2 [Criterion 4] says it couldn't share when both ways fail", async () => {
    setNavigator(
      'share',
      vi.fn(async () => {
        throw new TypeError('Not allowed');
      }),
    );
    setNavigator('clipboard', {
      writeText: vi.fn(async () => {
        throw new Error('blocked');
      }),
    });
    renderAt('/results/scan-1');

    await press(screen.getByRole('button', { name: 'Share result' }), () =>
      expect(screen.getByRole('button', { name: "Couldn't share" })).toBeInTheDocument(),
    );

    expect(screen.getByRole('button', { name: "Couldn't share" })).toBeInTheDocument();
    expect(screen.getByText('Landlord asks for payment by gift card')).toBeInTheDocument();
  });

  it('SCRUM-24-T-2 [Criterion 5] shares a My scans row and announces it', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const share = vi.fn<(data: ShareData) => Promise<void>>(async () => undefined);
    setNavigator('share', share);
    const { container } = renderAt('/scans');
    const title = '2 bed · $1,200 · Santa Cruz, CA';

    await press(screen.getByRole('button', { name: `Share result for ${title}` }), () =>
      expect(
        screen.getByRole('button', { name: `Shared result for ${title}` }),
      ).toBeInTheDocument(),
    );

    const [payload] = share.mock.calls[0];
    expect(await readSharedScan(dataOf(String(payload.url)))).toMatchObject({ score: 82 });
    const row = within(screen.getByRole('button', { name: `Shared result for ${title}` }));
    expect(row.getByText('Shared')).toBeInTheDocument();
    expect(container.querySelector('[aria-live="polite"]')).toHaveTextContent(
      `Shared the result for ${title}`,
    );

    await act(async () => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.getByRole('button', { name: `Share result for ${title}` })).toHaveTextContent(
      'Share',
    );
  });
});
