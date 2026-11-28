import ListingForm from '../components/ListingForm';
import type { CarArrivalInfo } from '../lib/carArrival';
import type { ListingInput } from '../types';
import '../styles/form.css';

interface CheckViewProps {
  onSubmit: (input: ListingInput) => void;
  submitting: boolean;
  submitError: string | null;
  /** Set when the visitor arrives through a car transition. */
  carArrival?: CarArrivalInfo | null;
  /** A listing link to start the form with, such as one from a shared result. */
  initialListingUrl?: string;
}

/** The listing form page for logged-out visitors. */
export default function CheckView({
  onSubmit,
  submitting,
  submitError,
  carArrival,
  initialListingUrl,
}: CheckViewProps) {
  return (
    <main className="main main--center">
      <div className="intro">
        <h1 className="intro__title">Check a rental listing before you pay</h1>
        <p className="intro__text">
          Paste a link and add a few details. Verilet checks the listing for common scam signals.
        </p>
      </div>
      <section className="card card--form" aria-label="Check a listing">
        <ListingForm
          onSubmit={onSubmit}
          submitting={submitting}
          submitError={submitError}
          carArrival={carArrival}
          initialListingUrl={initialListingUrl}
        />
      </section>
      <p className="footnote">Verilet gives a risk rating, not a guarantee.</p>
    </main>
  );
}
