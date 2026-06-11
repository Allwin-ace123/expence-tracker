import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

// Attach the saved JWT (if any) to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// --- Auth ---
export const signup = (data) => api.post('/auth/signup', data).then((r) => r.data);
export const login = (data) => api.post('/auth/login', data).then((r) => r.data);
export const fetchMe = () => api.get('/auth/me').then((r) => r.data);
export const updateBudgets = (budgets) =>
  api.put('/auth/budgets', { budgets }).then((r) => r.data);

// --- Expenses ---
export const fetchExpenses = (month) =>
  api.get('/expenses', { params: month ? { month } : {} }).then((r) => r.data.expenses);
export const addExpense = (data) => api.post('/expenses', data).then((r) => r.data.expense);
export const updateExpense = (id, data) =>
  api.put(`/expenses/${id}`, data).then((r) => r.data.expense);
export const deleteExpense = (id) => api.delete(`/expenses/${id}`).then((r) => r.data);

// --- AI Insights ---
export const fetchInsights = (month) =>
  api.get('/insights', { params: month ? { month } : {} }).then((r) => r.data);

export default api;
