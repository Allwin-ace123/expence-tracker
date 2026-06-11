export const CATEGORIES = [
  { id: 'food', label: 'Food', color: 'var(--cat-food)' },
  { id: 'transport', label: 'Transport', color: 'var(--cat-transport)' },
  { id: 'shopping', label: 'Shopping', color: 'var(--cat-shopping)' },
  { id: 'bills', label: 'Bills', color: 'var(--cat-bills)' },
  { id: 'entertainment', label: 'Entertainment', color: 'var(--cat-entertainment)' },
  { id: 'health', label: 'Health', color: 'var(--cat-health)' },
  { id: 'other', label: 'Other', color: 'var(--cat-other)' },
];

export function categoryColor(id) {
  return CATEGORIES.find((c) => c.id === id)?.color || 'var(--cat-other)';
}

export function formatCurrency(amount) {
  return `₹${Number(amount || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
}

export function formatDate(date) {
  return new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export function monthKey(date) {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}
