import { useState } from 'react';
import { BookOpen } from 'lucide-react';
import { login, signup } from '../api';

export default function Login({ onAuth }) {
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = mode === 'login' ? await login(form) : await signup(form);
      localStorage.setItem('token', data.token);
      onAuth(data.user);
    } catch (err) {
      setError(err?.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-screen">
      <div className="auth-side">
        <div className="brand" style={{ color: '#fdf9ee' }}>
          <span className="brand-mark" style={{ background: '#fdf9ee', color: '#1b3a2b' }}>
            <BookOpen size={18} />
          </span>
          Ledger
        </div>
        <div>
          <h1>Know where every rupee goes — and what to do about it.</h1>
          <div className="ledger-lines">
            <div className="ledger-line">
              <span>Food</span>
              <span>+18% vs last month</span>
            </div>
            <div className="ledger-line">
              <span>Transport</span>
              <span>−6% vs last month</span>
            </div>
            <div className="ledger-line">
              <span>Subscriptions</span>
              <span>2 unused found</span>
            </div>
          </div>
        </div>
        <p className="footnote">Track expenses, see clear charts, and get plain-language tips on where to cut back.</p>
      </div>

      <div className="auth-form">
        <div className="auth-form-inner">
          <h2>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h2>
          <p className="sub">
            {mode === 'login'
              ? 'Log in to see your spending dashboard.'
              : 'Start tracking your expenses in under a minute.'}
          </p>

          {error && <div className="error-banner">{error}</div>}

          <form onSubmit={handleSubmit}>
            {mode === 'signup' && (
              <div className="field">
                <label htmlFor="name">Name</label>
                <input
                  id="name"
                  type="text"
                  value={form.name}
                  onChange={(e) => update('name', e.target.value)}
                  placeholder="Your name"
                  required
                />
              </div>
            )}
            <div className="field">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                value={form.email}
                onChange={(e) => update('email', e.target.value)}
                placeholder="you@example.com"
                required
              />
            </div>
            <div className="field">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                value={form.password}
                onChange={(e) => update('password', e.target.value)}
                placeholder="At least 6 characters"
                minLength={6}
                required
              />
            </div>
            <button type="submit" className="icon-btn primary" style={{ width: '100%', justifyContent: 'center' }} disabled={loading}>
              {loading ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Sign up'}
            </button>
          </form>

          <div className="auth-toggle">
            {mode === 'login' ? (
              <>
                New here?{' '}
                <button type="button" onClick={() => setMode('signup')}>
                  Create an account
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button type="button" onClick={() => setMode('login')}>
                  Log in
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
