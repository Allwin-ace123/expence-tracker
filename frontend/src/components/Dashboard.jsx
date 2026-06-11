import { useEffect, useMemo, useState } from 'react';
import { Plus, LogOut, TrendingUp, TrendingDown, Wallet, Receipt as ReceiptIcon } from 'lucide-react';
import {
  fetchExpenses,
  addExpense,
  updateExpense,
  deleteExpense,
  fetchInsights,
} from '../api';
import { formatCurrency, monthKey } from '../categories';
import ReceiptTape from './ReceiptTape';
import Charts from './Charts';
import AIInsights from './AIInsights';
import ExpenseForm from './ExpenseForm';
import ExpenseList from './ExpenseList';
import ExportReport from './ExportReport';

function previousMonthKey(key) {
  const [y, m] = key.split('-').map(Number);
  const d = new Date(y, m - 1 - 1, 1);
  return monthKey(d);
}

export default function Dashboard({ user, onLogout }) {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [insights, setInsights] = useState([]);
  const [insightsLoading, setInsightsLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const currentMonth = monthKey(new Date());
  const previousMonth = previousMonthKey(currentMonth);

  async function loadAll() {
    setLoading(true);
    try {
      const data = await fetchExpenses();
      setExpenses(data);
    } finally {
      setLoading(false);
    }
  }

  async function loadInsights() {
    setInsightsLoading(true);
    try {
      const data = await fetchInsights();
      setInsights(data.insights);
    } catch {
      setInsights(['Could not reach the AI insights service. Add a few expenses and try again.']);
    } finally {
      setInsightsLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
    loadInsights();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stats = useMemo(() => {
    const current = expenses.filter((e) => monthKey(e.date) === currentMonth);
    const previous = expenses.filter((e) => monthKey(e.date) === previousMonth);
    const currentTotal = current.reduce((s, e) => s + e.amount, 0);
    const previousTotal = previous.reduce((s, e) => s + e.amount, 0);
    const delta = previousTotal > 0 ? ((currentTotal - previousTotal) / previousTotal) * 100 : null;

    const byCategory = {};
    for (const e of current) byCategory[e.category] = (byCategory[e.category] || 0) + e.amount;
    const top = Object.entries(byCategory).sort((a, b) => b[1] - a[1])[0];

    return {
      currentTotal,
      previousTotal,
      delta,
      count: current.length,
      topCategory: top ? top[0] : null,
      topAmount: top ? top[1] : 0,
    };
  }, [expenses, currentMonth, previousMonth]);

  const currentMonthExpenses = expenses.filter((e) => monthKey(e.date) === currentMonth);

  async function handleSave(data) {
    if (editing) {
      const updated = await updateExpense(editing._id, data);
      setExpenses((list) => list.map((e) => (e._id === updated._id ? updated : e)));
    } else {
      const created = await addExpense(data);
      setExpenses((list) => [created, ...list]);
    }
    setFormOpen(false);
    setEditing(null);
    loadInsights();
  }

  async function handleDelete(expense) {
    if (!confirm('Delete this expense?')) return;
    await deleteExpense(expense._id);
    setExpenses((list) => list.filter((e) => e._id !== expense._id));
    loadInsights();
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">
            <ReceiptIcon size={18} />
          </span>
          Ledger
        </div>
        <div className="topbar-right no-print">
          <span>Hi, {user?.name?.split(' ')[0] || 'there'}</span>
          <button className="icon-btn" onClick={onLogout}>
            <LogOut size={16} />
            Log out
          </button>
        </div>
      </header>

      <main className="main">
        <div className="page-head">
          <div>
            <h1>Your spending dashboard</h1>
            <p>
              {new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })} overview
            </p>
          </div>
          <div className="actions-row">
            <ExportReport expenses={currentMonthExpenses} month={currentMonth} />
            <button
              className="icon-btn primary no-print"
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
              }}
            >
              <Plus size={16} />
              Add expense
            </button>
          </div>
        </div>

        <div className="grid summary">
          <div className="card summary-card">
            <div className="label">Spent this month</div>
            <div className="value">{formatCurrency(stats.currentTotal)}</div>
            {stats.delta !== null && (
              <div className={`delta ${stats.delta >= 0 ? 'up' : 'down'}`}>
                {stats.delta >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                {Math.abs(Math.round(stats.delta))}% vs last month
              </div>
            )}
          </div>
          <div className="card summary-card">
            <div className="label">Last month</div>
            <div className="value">{formatCurrency(stats.previousTotal)}</div>
          </div>
          <div className="card summary-card">
            <div className="label">Transactions</div>
            <div className="value">{stats.count}</div>
          </div>
          <div className="card summary-card">
            <div className="label">Top category</div>
            <div className="value" style={{ textTransform: 'capitalize', fontSize: '1.2rem' }}>
              {stats.topCategory || '—'}
            </div>
            {stats.topCategory && <div className="delta">{formatCurrency(stats.topAmount)}</div>}
          </div>
        </div>

        <AIInsights insights={insights} loading={insightsLoading} />

        <ReceiptTape expenses={expenses} />

        <Charts expenses={expenses} currentMonth={currentMonth} previousMonth={previousMonth} />

        {loading ? (
          <div className="card">
            <div className="empty-state">Loading your expenses…</div>
          </div>
        ) : (
          <ExpenseList
            expenses={currentMonthExpenses}
            onEdit={(e) => {
              setEditing(e);
              setFormOpen(true);
            }}
            onDelete={handleDelete}
          />
        )}
      </main>

      {formOpen && (
        <ExpenseForm
          initial={editing}
          onSave={handleSave}
          onClose={() => {
            setFormOpen(false);
            setEditing(null);
          }}
        />
      )}
    </div>
  );
}
