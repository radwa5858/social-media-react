import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AuthLayout from '../components/AuthLayout';
import IconField from '../components/IconField';

const STATS = [
  { value: '2012', label: 'Founded' },
  { value: '40K+', label: 'Graduates' },
  { value: '50+', label: 'Partner companies' },
  { value: '5', label: 'Branches' },
  { value: '20', label: 'Diplomas available' },
];

function LoginHero() {
  return (
    <>
      <h1 className="auth-hero-title">Route Posts</h1>
      <p className="auth-hero-text">
        Connect with friends and the world around you on Route Posts.
      </p>

      <div className="auth-about">
        <p className="auth-about-eyebrow">About Route Academy</p>
        <h2 className="auth-about-title">Egypt’s Leading IT Training Center Since 2012</h2>
        <p className="auth-about-text">
          Route Academy is the premier IT training center in Egypt, established in 2012. We
          specialize in delivering high-quality training courses in programming, web
          development, and application development.
        </p>

        <div className="auth-stats">
          {STATS.map((s) => (
            <div className="auth-stat" key={s.label}>
              <strong>{s.value}</strong>
              <span>{s.label}</span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [banner, setBanner] = useState('');
  const [loading, setLoading] = useState(false);

  function validate() {
    const e = {};
    if (!email.trim()) e.email = 'Enter your email.';
    else if (!/^\S+@\S+\.\S+$/.test(email)) e.email = 'Enter a valid email.';
    if (!password) e.password = 'Enter your password.';
    return e;
  }

  async function handleSubmit(ev) {
    ev.preventDefault();
    if (loading) return;

    setBanner('');
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;

    setLoading(true);
    const result = await login(email.trim(), password);
    setLoading(false);

    if (!result.ok) {
      const details = result.details?.length ? ` ${result.details.join(' • ')}` : '';
      setBanner(`${result.error}${details}`);
      return;
    }

    const dest = location.state?.from?.pathname || '/';
    navigate(dest, { replace: true });
  }

  return (
    <AuthLayout active="login" hero={<LoginHero />}>
      <h2 className="auth-title">Log in to Route Posts</h2>
      <p className="auth-subtitle">Log in and continue your social journey.</p>

      {banner && (
        <div className="auth-banner" role="alert">
          {banner}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <IconField id="li-email" label="Email" icon="user" error={errors.email}>
          <input
            id="li-email"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
            }}
            aria-invalid={!!errors.email}
            placeholder="Email"
            autoComplete="email"
          />
        </IconField>

        <IconField id="li-password" label="Password" icon="key" error={errors.password}>
          <input
            id="li-password"
            type="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (errors.password) setErrors((p) => ({ ...p, password: undefined }));
            }}
            aria-invalid={!!errors.password}
            placeholder="Password"
            autoComplete="current-password"
          />
        </IconField>

        <button type="submit" className="auth-submit" disabled={loading}>
          {loading ? 'Logging in…' : 'Log In'}
        </button>
      </form>

      <p className="auth-footer">
        New here? <Link to="/signup">Create an account</Link>
      </p>
    </AuthLayout>
  );
}