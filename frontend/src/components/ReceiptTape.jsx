import { categoryColor, formatCurrency, formatDate } from '../categories';

export default function ReceiptTape({ expenses }) {
  const recent = [...expenses]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 12);

  if (recent.length === 0) return null;

  return (
    <div className="receipt-tape-wrap">
      <h2>Recent activity</h2>
      <div className="receipt-tape">
        {recent.map((e) => (
          <div className="receipt-item" key={e._id || e.id}>
            <div className="r-cat">
              <span className="r-dot" style={{ background: categoryColor(e.category) }} />
              {e.category}
            </div>
            <div className="r-amount">{formatCurrency(e.amount)}</div>
            <div className="r-meta">{formatDate(e.date)}{e.note ? ` · ${e.note}` : ''}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
