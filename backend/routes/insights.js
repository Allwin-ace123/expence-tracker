const express = require('express');
const Expense = require('../models/Expense');
const User = require('../models/User');
const auth = require('../middleware/auth');
const { generateInsights } = require('../utils/aiInsights');

const router = express.Router();

// GET /api/insights?month=2026-06
// Returns AI budgeting tips for the user's spending.
// - Always computes rule-based insights (fast, free, offline-friendly).
// - If ANTHROPIC_API_KEY is set, also asks Claude to rewrite them in a
//   warmer, more conversational voice and add 1-2 extra suggestions.
router.get('/', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    const expenses = await Expense.find({ user: req.userId }).sort({ date: 1 });

    const plain = expenses.map((e) => ({
      amount: e.amount,
      category: e.category,
      date: e.date,
    }));

    const budgets = user?.budgets ? Object.fromEntries(user.budgets) : {};
    const { insights, stats } = generateInsights(plain, budgets, req.query.month);

    if (!process.env.ANTHROPIC_API_KEY) {
      return res.json({ insights, stats, source: 'rule-based' });
    }

    // Optional: enrich with Claude for more natural phrasing
    try {
      const Anthropic = require('@anthropic-ai/sdk');
      const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

      const message = await anthropic.messages.create({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 400,
        messages: [
          {
            role: 'user',
            content:
              `Here are some rule-based personal finance observations:\n` +
              insights.map((i) => `- ${i}`).join('\n') +
              `\n\nRewrite these as 2-4 short, friendly, encouraging budgeting tips ` +
              `for a personal finance app. Return ONLY a JSON array of strings, ` +
              `nothing else.`,
          },
        ],
      });

      const text = message.content.find((c) => c.type === 'text')?.text || '[]';
      const cleaned = text.replace(/```json|```/g, '').trim();
      const aiInsights = JSON.parse(cleaned);

      return res.json({ insights: aiInsights, stats, source: 'claude' });
    } catch (aiErr) {
      // If Claude call fails for any reason, gracefully fall back
      return res.json({ insights, stats, source: 'rule-based-fallback', note: aiErr.message });
    }
  } catch (err) {
    res.status(500).json({ message: 'Could not generate insights.', error: err.message });
  }
});

module.exports = router;
