// Rule-based budgeting insight engine.
//
// Takes a flat list of expenses (each with amount, category, date) plus an
// optional budgets map ({ category: monthlyLimit }) and returns an array of
// human-readable insight strings. This runs with zero external dependencies
// and zero API cost - it's the default "AI" behind the AI tip card.
//
// If ANTHROPIC_API_KEY is configured, routes/insights.js can additionally
// pass these raw insights to Claude to be rewritten in a friendlier voice.

const TIPS = {
  food: 'consider cooking at home more often or batch-prepping meals',
  transport: 'look at carpooling, public transit, or combining errands into fewer trips',
  shopping: 'try a 24-hour rule before non-essential purchases',
  bills: 'review subscriptions and recurring charges for ones you no longer use',
  entertainment: 'set a weekly entertainment cap and look for free or discounted options',
  health: 'check if recurring purchases qualify for a subscription discount',
  other: 'review this category for one-off purchases that could be planned ahead',
};

function monthKey(date) {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function previousMonthKey(key) {
  const [y, m] = key.split('-').map(Number);
  const d = new Date(y, m - 1 - 1, 1); // go back one month
  return monthKey(d);
}

function sumByCategory(expenses) {
  const totals = {};
  for (const e of expenses) {
    totals[e.category] = (totals[e.category] || 0) + e.amount;
  }
  return totals;
}

/**
 * @param {Array<{amount:number, category:string, date:string|Date}>} expenses
 * @param {Object} [budgets] - optional { category: monthlyLimit }
 * @param {string} [referenceMonth] - YYYY-MM, defaults to the latest month present
 * @returns {{ insights: string[], stats: object }}
 */
function generateInsights(expenses, budgets = {}, referenceMonth) {
  if (!expenses || expenses.length === 0) {
    return {
      insights: ['Add a few expenses to start getting personalized spending insights.'],
      stats: {},
    };
  }

  const months = expenses.map((e) => monthKey(e.date));
  const current = referenceMonth || months.sort().slice(-1)[0];
  const previous = previousMonthKey(current);

  const currentExpenses = expenses.filter((e) => monthKey(e.date) === current);
  const previousExpenses = expenses.filter((e) => monthKey(e.date) === previous);

  const currentTotals = sumByCategory(currentExpenses);
  const previousTotals = sumByCategory(previousExpenses);

  const currentTotal = currentExpenses.reduce((s, e) => s + e.amount, 0);
  const previousTotal = previousExpenses.reduce((s, e) => s + e.amount, 0);

  const insights = [];

  // 1. Category-level month-over-month increases (the headline feature)
  const categories = new Set([...Object.keys(currentTotals), ...Object.keys(previousTotals)]);
  const changes = [];

  for (const cat of categories) {
    const cur = currentTotals[cat] || 0;
    const prev = previousTotals[cat] || 0;
    if (prev > 0 && cur > 0) {
      const pctChange = ((cur - prev) / prev) * 100;
      changes.push({ cat, pctChange, cur, prev });
    }
  }

  // Largest increase first
  changes.sort((a, b) => b.pctChange - a.pctChange);

  for (const change of changes) {
    if (change.pctChange >= 20) {
      insights.push(
        `You spent ${Math.round(change.pctChange)}% more on ${change.cat} this month — ` +
          `${TIPS[change.cat] || TIPS.other}.`
      );
    } else if (change.pctChange <= -20) {
      insights.push(
        `Nice work — your ${change.cat} spending is down ${Math.abs(Math.round(change.pctChange))}% ` +
          `compared to last month.`
      );
    }
  }

  // 2. Overall month-over-month trend
  if (previousTotal > 0) {
    const overallChange = ((currentTotal - previousTotal) / previousTotal) * 100;
    if (overallChange >= 15) {
      insights.push(
        `Your total spending is up ${Math.round(overallChange)}% versus last month. ` +
          `Review your largest categories below to find where to cut back.`
      );
    } else if (overallChange <= -15) {
      insights.push(
        `Great progress — total spending dropped ${Math.abs(Math.round(overallChange))}% ` +
          `compared to last month. Keep it up!`
      );
    }
  }

  // 3. Budget checks (if the user has set monthly budgets)
  for (const [cat, limit] of Object.entries(budgets || {})) {
    const spent = currentTotals[cat] || 0;
    if (limit > 0 && spent > limit) {
      const overBy = Math.round(((spent - limit) / limit) * 100);
      insights.push(
        `You're ${overBy}% over your monthly ${cat} budget (₹${spent.toFixed(0)} of ₹${limit}).`
      );
    } else if (limit > 0 && spent >= limit * 0.85) {
      insights.push(
        `Heads up — you've used ${Math.round((spent / limit) * 100)}% of your ${cat} budget for this month.`
      );
    }
  }

  // 4. Largest single category this month (always useful context)
  const sortedCurrent = Object.entries(currentTotals).sort((a, b) => b[1] - a[1]);
  if (sortedCurrent.length > 0) {
    const [topCat, topAmount] = sortedCurrent[0];
    const share = currentTotal > 0 ? Math.round((topAmount / currentTotal) * 100) : 0;
    if (share >= 35) {
      insights.push(
        `${topCat[0].toUpperCase()}${topCat.slice(1)} is your biggest expense this month at ` +
          `${share}% of total spending (₹${topAmount.toFixed(0)}).`
      );
    }
  }

  // 5. Fallback if nothing notable was found
  if (insights.length === 0) {
    insights.push('Your spending looks steady compared to last month — no unusual changes detected.');
  }

  return {
    insights,
    stats: { current, previous, currentTotal, previousTotal, currentTotals, previousTotals },
  };
}

module.exports = { generateInsights, monthKey, previousMonthKey };
