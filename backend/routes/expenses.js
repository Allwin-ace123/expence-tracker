const express = require('express');
const Expense = require('../models/Expense');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

// GET /api/expenses?month=2026-06 - list expenses, optionally filtered by month (YYYY-MM)
router.get('/', async (req, res) => {
  const { month } = req.query;
  const filter = { user: req.userId };

  if (month) {
    const [year, mon] = month.split('-').map(Number);
    const start = new Date(year, mon - 1, 1);
    const end = new Date(year, mon, 1);
    filter.date = { $gte: start, $lt: end };
  }

  const expenses = await Expense.find(filter).sort({ date: -1 });
  res.json({ expenses });
});

// POST /api/expenses
router.post('/', async (req, res) => {
  try {
    const { amount, category, note, date } = req.body;
    if (amount == null || !category) {
      return res.status(400).json({ message: 'Amount and category are required.' });
    }
    const expense = await Expense.create({
      user: req.userId,
      amount,
      category,
      note,
      date: date || Date.now(),
    });
    res.status(201).json({ expense });
  } catch (err) {
    res.status(400).json({ message: 'Could not add expense.', error: err.message });
  }
});

// PUT /api/expenses/:id
router.put('/:id', async (req, res) => {
  try {
    const expense = await Expense.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      req.body,
      { new: true, runValidators: true }
    );
    if (!expense) return res.status(404).json({ message: 'Expense not found.' });
    res.json({ expense });
  } catch (err) {
    res.status(400).json({ message: 'Could not update expense.', error: err.message });
  }
});

// DELETE /api/expenses/:id
router.delete('/:id', async (req, res) => {
  const expense = await Expense.findOneAndDelete({ _id: req.params.id, user: req.userId });
  if (!expense) return res.status(404).json({ message: 'Expense not found.' });
  res.json({ message: 'Expense deleted.' });
});

module.exports = router;
