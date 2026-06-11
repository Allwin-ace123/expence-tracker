import { Sparkles } from 'lucide-react';

export default function AIInsights({ insights, loading }) {
  return (
    <div className="card insights-card" style={{ marginBottom: 22 }}>
      <h2>
        <Sparkles size={18} color="var(--color-accent)" />
        AI budgeting tips
      </h2>
      {loading ? (
        <div className="empty-state">Analyzing your spending…</div>
      ) : (
        (insights || []).map((tip, i) => (
          <div className="insight-item" key={i}>
            <span className="bullet">●</span>
            <span>{tip}</span>
          </div>
        ))
      )}
    </div>
  );
}
