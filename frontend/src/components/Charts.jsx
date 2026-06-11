import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from 'recharts';
import { CATEGORIES, categoryColor, formatCurrency, monthKey } from '../categories';

function buildCategoryTotals(expenses, month) {
  const totals = {};
  for (const e of expenses) {
    if (monthKey(e.date) !== month) continue;
    totals[e.category] = (totals[e.category] || 0) + e.amount;
  }
  return CATEGORIES.filter((c) => totals[c.id]).map((c) => ({
    name: c.label,
    value: totals[c.id],
    color: c.color,
  }));
}

function buildMonthlyComparison(expenses, currentMonth, previousMonth) {
  const currentTotals = {};
  const previousTotals = {};

  for (const e of expenses) {
    const key = monthKey(e.date);
    if (key === currentMonth) currentTotals[e.category] = (currentTotals[e.category] || 0) + e.amount;
    if (key === previousMonth) previousTotals[e.category] = (previousTotals[e.category] || 0) + e.amount;
  }

  return CATEGORIES.map((c) => ({
    name: c.label,
    Previous: previousTotals[c.id] || 0,
    Current: currentTotals[c.id] || 0,
  })).filter((row) => row.Previous > 0 || row.Current > 0);
}

export default function Charts({ expenses, currentMonth, previousMonth }) {
  const pieData = buildCategoryTotals(expenses, currentMonth);
  const barData = buildMonthlyComparison(expenses, currentMonth, previousMonth);

  // Resolve CSS variable colors to actual hex for recharts (which doesn't read CSS vars)
  const resolveColor = (cssVar) => {
    if (typeof window === 'undefined') return '#999';
    const styles = getComputedStyle(document.documentElement);
    const match = cssVar.match(/var\((--[^)]+)\)/);
    return match ? styles.getPropertyValue(match[1]).trim() : cssVar;
  };

  return (
    <div className="grid charts">
      <div className="card">
        <h2>This month vs. last month</h2>
        {barData.length === 0 ? (
          <div className="empty-state">Add expenses for two months to compare trends.</div>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={barData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e4ddd0" />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#8b8378' }} />
              <YAxis tick={{ fontSize: 12, fill: '#8b8378' }} />
              <Tooltip formatter={(v) => formatCurrency(v)} />
              <Legend />
              <Bar dataKey="Previous" fill="#e4ddd0" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Current" fill="#1b3a2b" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="card">
        <h2>This month's breakdown</h2>
        {pieData.length === 0 ? (
          <div className="empty-state">No expenses logged for this month yet.</div>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={pieData}
                dataKey="value"
                nameKey="name"
                innerRadius={55}
                outerRadius={95}
                paddingAngle={2}
              >
                {pieData.map((entry, i) => (
                  <Cell key={i} fill={resolveColor(entry.color)} />
                ))}
              </Pie>
              <Tooltip formatter={(v) => formatCurrency(v)} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
