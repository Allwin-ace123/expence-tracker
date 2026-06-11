import { Pencil, Trash2 } from 'lucide-react';
import { categoryColor, formatCurrency, formatDate } from '../categories';

const PAYMENT_METHOD_ICONS = {
  cash: '💵',
  googlepay: 'G',
  paytm: 'P',
  card: '💳',
  'bank-transfer': '🏦',
  other: '📱',
};

export default function ExpenseList({ expenses, onEdit, onDelete }) {
  const sorted = [...expenses].sort((a, b) => new Date(b.date) - new Date(a.date));

  return (
    <div className="card">
      <h2>Expenses this month</h2>
      {sorted.length === 0 ? (
        <div className="empty-state">No expenses yet — add your first one to get started.</div>
      ) : (
        <div className="expense-table-wrap">
          <table className="expenses">
            <thead>
              <tr>
                <th>Date</th>
                <th>Category</th>
                <th>Payment</th>
                <th>Note</th>
                <th style={{ textAlign: 'right' }}>Amount</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((e) => (
                <tr key={e._id || e.id}>
                  <td>{formatDate(e.date)}</td>
                  <td>
                    <span className="cat-pill">
                      <span className="cat-dot" style={{ background: categoryColor(e.category) }} />
                      {e.category}
                    </span>
                  </td>
                  <td>
                    <span className="payment-badge" title={e.paymentMethod || 'cash'}>
                      {PAYMENT_METHOD_ICONS[e.paymentMethod || 'cash']} {e.paymentMethod === 'googlepay' ? 'GPay' : e.paymentMethod === 'paytm' ? 'Paytm' : e.paymentMethod || 'cash'}
                    </span>
                  </td>
                  <td>{e.note || '—'}</td>
                  <td className="amount-cell" style={{ textAlign: 'right' }}>
                    {formatCurrency(e.amount)}
                  </td>
                  <td>
                    <div className="row-actions no-print">
                      <button onClick={() => onEdit(e)} aria-label="Edit expense" title="Edit">
                        <Pencil size={16} />
                      </button>
                      <button onClick={() => onDelete(e)} aria-label="Delete expense" title="Delete">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
