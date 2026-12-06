import {
  lazy,
  Suspense,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  Link,
  Navigate,
  NavigationType,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useNavigationType,
  useParams,
} from 'react-router-dom';
import { AUTH_PATHS, useAuthState } from './auth/authState';
import Header from './components/Header';
import { readCarArrival } from './lib/carArrival';
import { isInsufficientScan } from './lib/risk';
import { loadScans, parseTransientScan, saveScans } from './lib/scanStorage';
import { readPrefilledListingUrl } from './lib/shareLink';
import { readPreviewFlag, savePreviewFlag } from './lib/session';
import { shareButtonLabel, shareScan, type ShareStatus } from './lib/share';
import { checkListing as defaultCheckListing, type CheckListing } from './services/scanService';
import type { ListingInput, ScanResult } from './types';
import AboutView from './views/AboutView';
import CheckView from './views/CheckView';
import HomeView from './views/HomeView';
import LandingView from './views/LandingView';
import ResultsView from './views/ResultsView';
import ScansView from './views/ScansView';
import SharedResultView from './views/SharedResultView';

/** Props for the app root. */
interface AppProps {
  /**
   * Preview the signed-in (true) or signed-out (false) screens, whatever the real session is.
   * Left out, the dev server reads the `?loggedIn` flag and everyone else follows real sign-in.
   */
  loggedIn?: boolean;
  /** Scans to start with instead of the ones saved in this browser tab. */
  initialScans?: ScanResult[];
  /** Injectable for tests; defaults to the live `POST /api/evaluate` API client. */
  checkListing?: CheckListing;
}

/** The log in and sign up pages use Clerk's forms, so they load only when someone opens them. */
const AuthView = lazy(() => import('./views/AuthView'));

/**
 * The Preview bar is a development tool. Every development-only check in the app is written as
 * `import.meta.env.MODE === 'development'` so the build can drop that code from production.
 */
const DevNav =
  import.meta.env.MODE === 'development' ? lazy(() => import('./components/DevNav')) : null;

/**
 * Loads the sample scans the Preview bar shows. Only exists on the dev server, so the samples are
 * never bundled for users.
 */
const loadSampleScans =
  import.meta.env.MODE === 'development'
    ? async (): Promise<ScanResult[]> => (await import('./data/mockScans')).MOCK_SCANS
    : null;

/** Shown on the form when a check fails. */
const SUBMIT_ERROR = "We couldn't check that listing. Please try again.";

/** Props for the not-found page. */
interface NotFoundProps {
  /** Page heading, e.g. "Page not found". */
  title: string;
  /** One sentence explaining what happened. */
  text: string;
}

/**
 * A not-found page with a link back into the app.
 *
 * @param props The page's props.
 * @param props.title Page heading.
 * @param props.text Explanation under the heading.
 * @returns The not-found page.
 */
function NotFound({ title, text }: NotFoundProps) {
  return (
    <main className="main main--center">
      <div className="intro">
        <h1 className="intro__title">{title}</h1>
        <p className="intro__text">{text}</p>
        {title === "We couldn't find that scan" ? (
          <Link to="/check" className="button button--primary">
            Check a listing
          </Link>
        ) : (
          <Link to="/" className="button button--primary">
            Go to the home page
          </Link>
        )}
      </div>
    </main>
  );
}

/**
 * Shown while sign-in is still checking for an existing session, or a page is still loading.
 *
 * @returns A loading message.
 */
function Loading() {
  return (
    <main className="main main--center">
      <p className="intro__text" role="status">
        Loading…
      </p>
    </main>
  );
}

/** Props shared by the routes that depend on sign-in. */
interface SignInRouteProps {
  /** Whether the visitor is signed in. */
  loggedIn: boolean;
  /** True while sign-in is still checking for a session. */
  pending: boolean;
}

/** Props for a route that needs an account. */
interface RequireAccountProps extends SignInRouteProps {
  /** The page that needs an account. */
  children: ReactNode;
}

/**
 * Shows a page only to signed-in visitors. Others go to the landing page, keeping any car
 * transition (SCRUM-48-T-7 criterion 10).
 *
 * @param props The route's props.
 * @returns The page, a loading message while sign-in is checked, or a redirect home.
 */
function RequireAccount({ loggedIn, pending, children }: RequireAccountProps) {
  const { state } = useLocation();
  if (pending) {
    return <Loading />;
  }
  if (loggedIn) {
    return children;
  }
  return <Navigate to="/" replace state={state} />;
}

/**
 * The page for `/`: the landing page for signed-out visitors. Signed-in visitors have no use for
 * it, so they go on to `/check`, the one page with the listing form, keeping any car transition.
 *
 * @param props The route's props.
 * @returns The landing page, a loading message while sign-in is checked, or a redirect.
 */
function RootRoute({ loggedIn, pending }: SignInRouteProps) {
  const { state } = useLocation();
  if (pending) {
    return <Loading />;
  }
  if (loggedIn) {
    return <Navigate to="/check" replace state={state} />;
  }
  return <LandingView />;
}

/** Props for the `/check` route. */
interface CheckRouteProps extends SignInRouteProps {
  /** Scans kept in this browser tab, listed under the form for signed-in visitors. */
  scans: ScanResult[];
  /** Checks the submitted listing. */
  onSubmit: (input: ListingInput) => void;
  /** Whether a check is running. */
  submitting: boolean;
  /** Message from the last failed check, if any. */
  submitError: string | null;
}

/**
 * The page for `/check`, the listing form for everyone: signed-in visitors also see their recent
 * scans under it. Picks up the car transition from the page that linked here.
 *
 * @param props The route's props.
 * @returns The form page, or a loading message while sign-in is checked.
 */
function CheckRoute({
  loggedIn,
  pending,
  scans,
  onSubmit,
  submitting,
  submitError,
}: CheckRouteProps) {
  const { state } = useLocation();
  const carArrival = useMemo(() => readCarArrival(state), [state]);
  const initialListingUrl = readPrefilledListingUrl(state);
  if (pending) {
    return <Loading />;
  }
  if (loggedIn) {
    return (
      <HomeView
        scans={scans}
        onSubmit={onSubmit}
        submitting={submitting}
        submitError={submitError}
        carArrival={carArrival}
        initialListingUrl={initialListingUrl}
      />
    );
  }
  return (
    <CheckView
      onSubmit={onSubmit}
      submitting={submitting}
      submitError={submitError}
      carArrival={carArrival}
      initialListingUrl={initialListingUrl}
    />
  );
}

/** Props for the results route. */
interface ResultsRouteProps {
  /** Scans kept in this browser tab. */
  scans: ScanResult[];
  /** Whether the visitor is signed in, which changes the back link and details panel. */
  loggedIn: boolean;
  /** Shares a scan's link. */
  onShare: (scan: ScanResult) => void;
  /** Outcome of the most recent share, for brief feedback on the button. */
  shareStatus: ShareStatus | null;
}

/**
 * Opens the scan named in the address, or a not-found page when this tab doesn't have it.
 * Falls back to a Zod-validated transient scan passed via router state for `INSUFFICIENT_DATA`.
 *
 * @param props The route's props.
 * @returns The results page for the scan, or a not-found page.
 */
function ResultsRoute({ scans, loggedIn, onShare, shareStatus }: ResultsRouteProps) {
  const { scanId } = useParams();
  const { state } = useLocation();
  const scan =
    scans.find((candidate) => candidate.id === scanId) ?? parseTransientScan(state, scanId);
  if (!scan) {
    return (
      <NotFound
        title="We couldn't find that scan"
        text="Scans are only kept in the browser tab they were made in, so this one can't be opened here."
      />
    );
  }
  const isInsufficient = isInsufficientScan(scan);
  return (
    <ResultsView
      key={scan.id}
      scan={scan}
      backLabel={loggedIn && !isInsufficient ? '← My scans' : '← Check another listing'}
      backTo={loggedIn && !isInsufficient ? '/scans' : '/check'}
      onShare={() => onShare(scan)}
      shareLabel={shareButtonLabel(scan.id, shareStatus, 'Share result')}
      defaultExpanded={loggedIn}
    />
  );
}

/**
 * The app: header, routes, and the development Preview bar. Keeps scans in the browser tab.
 *
 * @param props The app's props.
 * @param props.loggedIn Preview the signed-in (true) or signed-out (false) screens.
 * @param props.initialScans Scans to start with.
 * @param props.checkListing Evaluates a listing; defaults to the live `POST /api/evaluate` client.
 * @returns The app.
 */
function App({
  loggedIn: previewProp,
  initialScans,
  checkListing = defaultCheckListing,
}: AppProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const navigationType = useNavigationType();

  // Every new page starts at the top. Back and forward keep the browser's saved position. This
  // runs before page effects, so the How it works car starts from the top of the road.
  useLayoutEffect(() => {
    if (navigationType !== NavigationType.Pop) {
      window.scrollTo(0, 0);
    }
  }, [location.pathname, navigationType]);

  const auth = useAuthState();
  // The Preview bar overrides real sign-in in either direction; null follows the real session.
  const [preview, setPreview] = useState<boolean | null>(() => {
    if (previewProp !== undefined) {
      return previewProp;
    }
    return import.meta.env.MODE === 'development' ? readPreviewFlag(location.search) : null;
  });
  const loggedIn = preview ?? auth.isSignedIn;
  const authPending = preview === null && auth.configured && !auth.isLoaded;

  // Remember the preview for this tab, outside of rendering.
  useEffect(() => {
    if (import.meta.env.MODE === 'development' && previewProp === undefined) {
      savePreviewFlag(preview);
    }
  }, [preview, previewProp]);

  // Real scans are kept in this browser tab. Sample scans for the preview are only loaded on the
  // dev server, are kept in memory, and are never saved with the real ones.
  const [scans, setScans] = useState<ScanResult[]>(() => initialScans ?? loadScans() ?? []);
  const [samples, setSamples] = useState<ScanResult[]>([]);
  const [showSamples, setShowSamples] = useState(preview === true && initialScans === undefined);
  const visibleScans = useMemo(
    () => (showSamples ? [...scans, ...samples] : scans),
    [scans, samples, showSamples],
  );

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [shareStatus, setShareStatus] = useState<ShareStatus | null>(null);
  const shareTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(shareTimer.current), []);

  useEffect(() => saveScans(scans), [scans]);

  useEffect(() => {
    if (!showSamples || !loadSampleScans || samples.length > 0) {
      return;
    }
    let active = true;
    loadSampleScans().then((sampleScans) => {
      if (active) {
        setSamples(sampleScans);
      }
    });
    return () => {
      active = false;
    };
  }, [showSamples, samples.length]);

  /**
   * Goes to another page and clears any error from the last check.
   *
   * @param path Page to open.
   */
  function goTo(path: string) {
    setSubmitError(null);
    navigate(path);
  }

  /**
   * Checks a listing, keeps the result, and opens it. Shows an error on the form if it fails.
   *
   * @param input The validated form values.
   */
  async function handleSubmit(input: ListingInput) {
    setSubmitting(true);
    setSubmitError(null);
    try {
      const scan = await checkListing(input);
      if (isInsufficientScan(scan)) {
        navigate(`/results/${scan.id}`, { state: { transientScan: scan } });
      } else {
        setScans((current) => [scan, ...current]);
        navigate(`/results/${scan.id}`);
      }
    } catch {
      setSubmitError(SUBMIT_ERROR);
    } finally {
      setSubmitting(false);
    }
  }

  /**
   * Shares a scan's link and shows how it went for two seconds. Closing the share sheet changes
   * nothing.
   *
   * @param scan The scan to share.
   */
  async function handleShare(scan: ScanResult): Promise<void> {
    const outcome = await shareScan(scan);
    if (outcome === 'cancelled') {
      return;
    }
    setShareStatus({ id: scan.id, outcome });
    clearTimeout(shareTimer.current);
    shareTimer.current = setTimeout(() => setShareStatus(null), 2000);
  }

  /** Opens a sample result from the Preview bar, loading the sample scans first if needed. */
  async function previewResults() {
    if (!loadSampleScans) {
      return;
    }
    const sampleScans = samples.length > 0 ? samples : await loadSampleScans();
    setSamples(sampleScans);
    setShowSamples(true);
    goTo(`/results/${sampleScans[0].id}`);
  }

  /** Switches the Preview bar between the signed-in and signed-out screens, even when signed in. */
  function toggleLoggedIn() {
    if (!loggedIn) {
      setShowSamples(true);
    }
    setPreview(!loggedIn);
    goTo('/');
  }

  const warm = !loggedIn;

  return (
    <div className={warm ? 'app theme-warm' : 'app'}>
      <Header loggedIn={loggedIn} pending={authPending} />
      <Routes>
        <Route path="/" element={<RootRoute loggedIn={loggedIn} pending={authPending} />} />
        <Route
          path="/check"
          element={
            <CheckRoute
              loggedIn={loggedIn}
              pending={authPending}
              scans={visibleScans}
              onSubmit={handleSubmit}
              submitting={submitting}
              submitError={submitError}
            />
          }
        />
        <Route
          path={`${AUTH_PATHS.signIn}/*`}
          element={
            <Suspense fallback={<Loading />}>
              <AuthView mode="sign-in" />
            </Suspense>
          }
        />
        <Route
          path={`${AUTH_PATHS.signUp}/*`}
          element={
            <Suspense fallback={<Loading />}>
              <AuthView mode="sign-up" />
            </Suspense>
          }
        />
        <Route path="/how-it-works" element={<AboutView />} />
        <Route path="/shared/:data" element={<SharedResultView />} />
        <Route path="/s/:id" element={<SharedResultView />} />
        <Route
          path="/scans"
          element={
            <RequireAccount loggedIn={loggedIn} pending={authPending}>
              <ScansView scans={visibleScans} onShareScan={handleShare} shareStatus={shareStatus} />
            </RequireAccount>
          }
        />
        <Route
          path="/results/:scanId"
          element={
            <ResultsRoute
              scans={visibleScans}
              loggedIn={loggedIn}
              onShare={handleShare}
              shareStatus={shareStatus}
            />
          }
        />
        <Route
          path="*"
          element={<NotFound title="Page not found" text="That page doesn't exist or has moved." />}
        />
      </Routes>
      {DevNav && (
        <Suspense fallback={null}>
          <DevNav
            loggedIn={loggedIn}
            onToggleLoggedIn={toggleLoggedIn}
            onShowCheck={() => goTo('/check')}
            onShowResults={previewResults}
            onShowScans={() => goTo('/scans')}
          />
        </Suspense>
      )}
    </div>
  );
}

export default App;
