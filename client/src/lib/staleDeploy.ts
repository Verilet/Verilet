/**
 * Recovery for a tab opened before a new deploy. Each deploy renames the app's code files, so a
 * page loaded earlier asks for files that are gone (Clerk's code and the account button are only
 * downloaded at sign-in). Vite reports that with a `vite:preloadError` event; reloading picks up
 * the new deploy's files.
 */

/** Where the time of the last automatic reload is kept, for this tab. */
export const STALE_RELOAD_KEY = 'verilet:stale-reload';

/** A second failure this soon after a reload is a real error, not a stale tab, so it isn't retried. */
export const STALE_RELOAD_WINDOW_MS = 10_000;

/** The parts of `window` the listener uses, so tests can pass their own. */
export interface StaleDeployWindow {
  addEventListener: (type: string, listener: (event: Event) => void) => void;
  removeEventListener: (type: string, listener: (event: Event) => void) => void;
  sessionStorage: Pick<Storage, 'getItem' | 'setItem'>;
  location: Pick<Location, 'reload'>;
}

/**
 * Whether to reload for a missing file: only when the tab hasn't just reloaded for one, so a file
 * that is really missing can't make the page reload forever.
 *
 * @param lastReload When the tab last reloaded for a missing file, as stored, or null.
 * @param now The current time in milliseconds.
 * @returns True when a reload should be tried.
 */
export function shouldReloadForStaleFiles(lastReload: string | null, now: number): boolean {
  const last = Number(lastReload);
  return !Number.isFinite(last) || last <= 0 || now - last > STALE_RELOAD_WINDOW_MS;
}

/**
 * Reloads the page once when a code file from an older deploy can't be loaded. A second failure
 * soon after is left to the error boundary, which shows a message with a Reload button.
 *
 * @param win The window to listen on.
 * @param now Returns the current time in milliseconds.
 * @returns A function that stops listening.
 */
export function listenForStaleFiles(
  win: StaleDeployWindow = window,
  now: () => number = Date.now,
): () => void {
  const onPreloadError = (event: Event) => {
    let lastReload: string | null = null;
    try {
      lastReload = win.sessionStorage.getItem(STALE_RELOAD_KEY);
    } catch {
      // Storage can be blocked; treat it as never having reloaded.
    }
    if (!shouldReloadForStaleFiles(lastReload, now())) {
      return;
    }
    try {
      win.sessionStorage.setItem(STALE_RELOAD_KEY, String(now()));
    } catch {
      // Without storage there is no loop guard, so don't reload; the error boundary takes over.
      return;
    }
    // Stops Vite from throwing the error, since the reload replaces the page.
    event.preventDefault();
    win.location.reload();
  };
  win.addEventListener('vite:preloadError', onPreloadError);
  return () => win.removeEventListener('vite:preloadError', onPreloadError);
}
