import { Download, Printer } from 'lucide-react';
import { formatDate } from '../categories';

function downloadCSV(expenses, month) {
  const header = ['Date', 'Category', 'Note', 'Amount'];
  const rows = expenses.map((e) => [
    new Date(e.date).toISOString().slice(0, 10),
    e.category,
    (e.note || '').replace(/,/g, ';'),
    e.amount,
  ]);

  const csv = [header, ...rows].map((r) => r.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = `expense-report-${month}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function ExportReport({ expenses, month }) {
  return (
    <div className="actions-row no-print">
      <button className="icon-btn" onClick={() => downloadCSV(expenses, month)}>
        <Download size={16} />
        Export CSV
      </button>
      <button className="icon-btn" onClick={() => window.print()}>
        <Printer size={16} />
        Print / Save as PDF
      </button>
    </div>
  );
}
