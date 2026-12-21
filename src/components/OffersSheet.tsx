interface OffersSheetProps {
  promo: boolean;
  onTogglePromo: () => void;
}

export function OffersSheet({ promo, onTogglePromo }: OffersSheetProps) {
  return (
    <div className="offer">
      <h3>10% off your night ride</h3>
      <p>
        Try <code>ROVE10</code> on the sample fares in this demo.
      </p>
      <button type="button" className="primary" onClick={onTogglePromo}>
        {promo ? 'Remove offer' : 'Apply offer'}
      </button>
    </div>
  );
}
