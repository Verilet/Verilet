import { Component, type ErrorInfo, type ReactNode } from 'react';

/** Props for the app-wide error boundary. */
interface ErrorBoundaryProps {
  /** The app. */
  children: ReactNode;
  /** Reloads the page. Defaults to `window.location.reload`; tests pass their own. */
  onReload?: () => void;
}

/** Whether something below has thrown. */
interface ErrorBoundaryState {
  failed: boolean;
}

/**
 * Catches an error anywhere in the app, such as a code file that fails to download, and shows a
 * message with a Reload button instead of a blank page. React needs a class component for this.
 */
export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { failed: false };

  /**
   * Switches to the error message after a child throws.
   *
   * @returns The new state.
   */
  static getDerivedStateFromError(): ErrorBoundaryState {
    return { failed: true };
  }

  /**
   * Logs the error, so it can still be found in the browser console.
   *
   * @param error What was thrown.
   * @param info Where in the app it was thrown.
   */
  componentDidCatch(error: unknown, info: ErrorInfo): void {
    console.error('Verilet hit an error', error, info.componentStack);
  }

  /**
   * Shows the app, or the error message once something has thrown.
   *
   * @returns The app or the error message.
   */
  render(): ReactNode {
    if (!this.state.failed) {
      return this.props.children;
    }
    const reload = this.props.onReload ?? (() => window.location.reload());
    return (
      <main className="main main--center">
        <div className="intro" role="alert">
          <h1 className="intro__title">Something went wrong</h1>
          <p className="intro__text">
            Reload the page to try again. If you were signing in, you&rsquo;ll stay signed in.
          </p>
          <button type="button" className="button button--primary" onClick={reload}>
            Reload
          </button>
        </div>
      </main>
    );
  }
}
