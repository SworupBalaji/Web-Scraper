import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../components/AuthContext.jsx';
import { Alert } from '../components/Feedback.jsx';

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const from = (location.state && location.state.from) || '/';

  if (user) return <Navigate to="/" replace />;

  async function handleSubmit(e) {
    e.preventDefault();
    if (loading) return;
    if (!email.trim() || !password) { setError('Enter your email and password.'); return; }
    setError('');
    setLoading(true);
    try {
      await login(email.trim(), password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  return (
    <section className="auth">
      <h1>Login</h1>
      <p className="lead">Sign in to scrape websites and view your history.</p>
      <form className="card form" onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} disabled={loading} />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input id="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} disabled={loading} />
        </div>
        {error && <Alert>{error}</Alert>}
        <div className="form__actions">
          <button type="submit" className="btn btn--primary" disabled={loading}>{loading ? 'Signing in…' : 'Login'}</button>
        </div>
        <p className="hint">No account yet? <Link to="/register">Register</Link></p>
      </form>
    </section>
  );
}
