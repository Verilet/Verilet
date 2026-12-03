import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ErrorBoundary from '../src/components/ErrorBoundary';
import {
  STALE_RELOAD_KEY,
  STALE_RELOAD_WINDOW_MS,
  listenForStaleFiles,
  shouldReloadForStaleFiles,
  type StaleDeployWindow,
} from '../src/lib/staleDeploy';

/**
 * A stand-in window with its own event target, storage and reload.
 *
 * @param stored What sessionStorage holds for the last reload, if anything.
 * @returns The window, plus its reload spy and storage.
 */
function fakeWindow(stored: string | null = null) {
  const target = new EventTarget();
  const storage = new Map<string, string>(stored === null ? [] : [[STALE_RELOAD_KEY, stored]]);
  const reload = vi.fn();
  const win: StaleDeployWindow = {
    addEventListener: (type, listener) => target.addEventListener(type, listener),
    removeEventListener: (type, listener) => target.removeEventListener(type, listener),
    sessionStorage: {
      getItem: (key) => storage.get(key) ?? null,
      setItem: (key, value) => void storage.set(key, value),
    },
    location: { reload },
  };
  /**
   * Fires Vite's event for a code file that failed to load.
   *
   * @returns The event, to check whether it was handled.
   */
  const failLoad = () => {
    const event = new Event('vite:preloadError', { cancelable: true });
    target.dispatchEvent(event);
    return event;
  };
  return { win, reload, storage, failLoad };
}

/**
 * A component that throws while rendering, like a lazy page whose code file failed to load.
 *
 * @returns Never returns.
 */
function Broken(): never {
  throw new Error('Failed to fetch dynamically imported module');
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('stale deploy recovery', () => {
  it('reloads once when a code file from an older deploy fails to load', () => {
    const { win, reload, storage, failLoad } = fakeWindow();
    const stop = listenForStaleFiles(win, () => 1_000_000);

    const event = failLoad();

    expect(reload).toHaveBeenCalledTimes(1);
    expect(event.defaultPrevented).toBe(true);
    expect(storage.get(STALE_RELOAD_KEY)).toBe('1000000');
    stop();
  });

  it('does not reload again when the same failure happens right after a reload', () => {
    const { win, reload, failLoad } = fakeWindow('1000000');
    const stop = listenForStaleFiles(win, () => 1_000_000 + STALE_RELOAD_WINDOW_MS - 1);

    const event = failLoad();

    expect(reload).not.toHaveBeenCalled();
    expect(event.defaultPrevented).toBe(false);
    stop();
  });

  it('reloads again once the last reload is long enough ago', () => {
    expect(shouldReloadForStaleFiles(null, 5)).toBe(true);
    expect(shouldReloadForStaleFiles('not a time', 5)).toBe(true);
    expect(shouldReloadForStaleFiles('1000', 1000 + STALE_RELOAD_WINDOW_MS)).toBe(false);
    expect(shouldReloadForStaleFiles('1000', 1001 + STALE_RELOAD_WINDOW_MS)).toBe(true);
  });

  it('stops listening when told to', () => {
    const { win, reload, failLoad } = fakeWindow();
    listenForStaleFiles(win, () => 1_000_000)();

    failLoad();

    expect(reload).not.toHaveBeenCalled();
  });
});

describe('ErrorBoundary Component', () => {
  it('shows a reload message instead of a blank page when the app throws', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const reload = vi.fn();

    render(
      <ErrorBoundary onReload={reload}>
        <Broken />
      </ErrorBoundary>,
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong');
    fireEvent.click(screen.getByRole('button', { name: 'Reload' }));
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('shows the app as usual when nothing throws', () => {
    render(
      <ErrorBoundary>
        <p>Verilet</p>
      </ErrorBoundary>,
    );

    expect(screen.getByText('Verilet')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).toBeNull();
  });
});
