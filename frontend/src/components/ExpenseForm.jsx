import { useState } from 'react';
import { CATEGORIES } from '../categories';

const todayISO = () => new Date().toISOString().slice(0, 10);

const PAYMENT_METHODS = [
  { id: 'cash', label: '💵 Cash', icon: '💵' },
  { id: 'googlepay', label: 'Google Pay', icon: '🔵' },
  { id: 'paytm', label: 'Paytm', icon: '💙' },
  { id: 'card', label: '💳 Card', icon: '💳' },
  { id: 'bank-transfer', label: '🏦 Bank Transfer', icon: '🏦' },
  { id: 'other', label: '📱 Other', icon: '📱' },
];

export default function ExpenseForm({ initial, onSave, onClose }) {
  const [form, setForm] = useState(
    initial
      ? {
          amount: initial.amount,
          category: initial.category,
          paymentMethod: initial.paymentMethod || 'cash',
          note: initial.note || '',
          date: new Date(initial.date).toISOString().slice(0, 10),
        }
      : { amount: '', category: 'food', paymentMethod: 'cash', note: '', date: todayISO() }
  );
  const [saving, setSaving] = useState(false);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave({ ...form, amount: Number(form.amount) });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>{initial ? 'Edit expense' : 'Add expense'}</h2>
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="amount">Amount (₹)</label>
            <input
              id="amount"
              type="number"
              min="0"
              step="0.01"
              value={form.amount}
              onChange={(e) => update('amount', e.target.value)}
              placeholder="0.00"
              required
              autoFocus
            />
          </div>
          <div className="field">
            <label htmlFor="category">Category</label>
            <select id="category" value={form.category} onChange={(e) => update('category', e.target.value)}>
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="paymentMethod">Payment Method</label>
            <select id="paymentMethod" value={form.paymentMethod} onChange={(e) => update('paymentMethod', e.target.value)}>
              {PAYMENT_METHODS.map((pm) => (
                <option key={pm.id} value={pm.id}>
                  {pm.label}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="date">Date</label>
            <input id="date" type="date" value={form.date} onChange={(e) => update('date', e.target.value)} required />
          </div>
          <div className="field">
            <label htmlFor="note">Note (optional)</label>
            <input
              id="note"
              type="text"
              value={form.note}
              onChange={(e) => update('note', e.target.value)}
              placeholder="e.g. Groceries at the market"
            />
          </div>
          <div className="modal-actions">
            <button type="button" className="icon-btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="icon-btn primary" disabled={saving}>
              {saving ? 'Saving…' : initial ? 'Save changes' : 'Add expense'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
