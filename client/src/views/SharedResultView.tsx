import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { RatingChip, StatusChip } from '../components/Chip';
import { scanMeta } from '../lib/format';
import { RATING_HEADLINE, ratingFromScore, ratingTone } from '../lib/risk';
import { checkListingStateFor, readSharedScan, type SharedScan } from '../lib/shareLink';
import '../styles/results.css';

/** Formats the day a shared result was checked, e.g. "Nov 20, 2026". */
const CHECKED_DATE = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});

/**
 * The day a shared result was checked, so the person can tell an old result from a new one.
 *
 * @param createdAt When the result was checked, as an ISO timestamp.
 * @returns e.g. "Nov 20, 2026".
 */
function formatCheckedDate(createdAt: string): string {
  return CHECKED_DATE.format(new Date(createdAt));
}

/**
 * A result someone shared, opened from a share link. It is read-only: the details are always
 * shown, and there is nothing to share or save. A broken link gets an explanation instead.
 *
 * @returns A loading message, the shared result, or a message that the link doesn't work.
 */
export default function SharedResultView() {
  const { data = '' } = useParams();
  // Reading a link takes a moment (it is decompressed). `read.data` records which link `read.scan`
  // came from, so opening a different link shows loading instead of the previous result.
  const [read, setRead] = useState<{ data: string; scan: SharedScan | null } | null>(null);

  useEffect(() => {
    let active = true;
    readSharedScan(data).then((scan) => {
      if (active) {
        setRead({ data, scan });
      }
    });
    return () => {
      active = false;
    };
  }, [data]);

  if (read?.data !== data) {
    return (
      <main className="main main--center">
        <p className="intro__text" role="status">
          Loading…
        </p>
      </main>
    );
  }

  const { scan } = read;
  if (!scan) {
    return (
      <main className="main main--center">
        <div className="intro">
          <h1 className="intro__title">This share link doesn&rsquo;t work</h1>
          <p className="intro__text">
            It may have been cut off when it was copied. Ask for the link again.
          </p>
          <Link to="/check" className="button button--primary">
            Check a listing
          </Link>
        </div>
      </main>
    );
  }

  const rating = ratingFromScore(scan.score);
  const headline = RATING_HEADLINE[rating];
  const tone = ratingTone(scan.score);

  return (
    <main className="main main--center">
      <div className="results">
        <section className="card card--summary" aria-labelledby="shared-heading">
          <p className="summary__shared">
            Someone shared this result with you. Check a listing yourself before sending money.
          </p>
          <div className="summary__meta">
            <p>{scanMeta(scan)}</p>
            <p>Checked {formatCheckedDate(scan.createdAt)}</p>
          </div>
          <RatingChip rating={rating} />
          <h1 className="summary__title" id="shared-heading">
            {headline.title}
          </h1>
          <p className="summary__advice">{headline.advice}</p>
          <div className="actions">
            <Link to="/check" state={checkListingStateFor(scan)} className="button button--primary">
              Check this listing yourself
            </Link>
          </div>
        </section>

        <section className="card card--details" aria-label="Result details">
          {scan.score !== null && (
            <>
              <p className="details__label">Risk score</p>
              <p className="score-figure">
                <span className={`score-figure__value score--${tone}`}>{scan.score}</span>
                <span className="score-figure__max">/ 100</span>
              </p>
              <div
                className="score-bar"
                role="meter"
                aria-label="Risk score"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={scan.score}
              >
                <div
                  className={`score-bar__fill score-bar__fill--${tone}`}
                  style={{ width: `${scan.score}%` }}
                />
              </div>
              <div className="score-scale">
                <span>0 · Low risk</span>
                <span>High risk · 100</span>
              </div>
              <hr className="divider" />
            </>
          )}
          <h2 className="details__heading">What we checked</h2>
          <ul className="checks">
            {scan.checks.map((check) => (
              <li key={check.id} className="check">
                <div className="check__text">
                  <span className="check__title">{check.title}</span>
                  <span className="check__detail">{check.detail}</span>
                </div>
                <StatusChip status={check.status} />
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
