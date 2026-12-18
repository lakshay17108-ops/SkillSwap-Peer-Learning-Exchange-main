import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Input from '../components/Input';
import Button from '../components/Button';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';

export default function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectTo = location.state?.from || '/discover';
  const redirectMessage = location.state?.message || '';

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const next = {};
    if (!form.email.trim()) next.email = 'Email is required';
    else if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) next.email = 'Enter a valid email address';
    if (!form.password) next.password = 'Password is required';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const user = await login({
        email: form.email.trim(),
        password: form.password,
      });
      showToast(`Welcome back, ${user.name}.`);
      navigate(user.role === 'admin' && redirectTo === '/discover' ? '/admin' : redirectTo, {
        replace: true,
      });
    } catch (err) {
      setServerError(err.message || 'Could not log in. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <main className="auth-shell">
        <div className="auth-panel">
          <span className="eyebrow">Member Access</span>
          <h1 className="font-serif" style={{ fontSize: 32, marginTop: 6, lineHeight: 1.12 }}>
            Welcome back
          </h1>
          <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginTop: 8 }}>
            Sign in to view your skill matches and manage swap requests.
          </p>

          {redirectMessage && <div className="auth-info-banner">{redirectMessage}</div>}

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            {serverError && (
              <div className="auth-error-banner" role="alert">
                {serverError}
              </div>
            )}

            <Input
              label="Email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@university.edu"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              error={errors.email}
            />

            <Input
              label="Password"
              name="password"
              type="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              error={errors.password}
            />

            <Button type="submit" size="lg" disabled={submitting} style={{ width: '100%' }}>
              {submitting ? 'Signing in...' : 'Log in'}
            </Button>
          </form>

          <div className="auth-footer-note">
            New to SkillSwap? <Link to="/register">Create a student profile</Link>
          </div>
        </div>
      </main>
    </div>
  );
}
