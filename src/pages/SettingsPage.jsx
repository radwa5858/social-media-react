import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Field from '../components/Field';
import './Settings.css';

export default function SettingsPage() {
  const { currentUser, changePassword } = useAuth();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState({});
  const [banner, setBanner] = useState(null);
  const [loading, setLoading] = useState(false);

  function validate() {
    const e = {};
    if (!current) e.current = 'Enter your current password.';
    if (!next) e.next = 'Choose a new password.';
    else if (next.length < 6) e.next = 'At least 6 characters.';
    else if (next === current) e.next = 'Choose a different password.';
    if (confirm !== next) e.confirm = 'Passwords don\u2019t match.';
    return e;
  }

  async function handleSubmit(ev) {
    ev.preventDefault();
    if (loading) return;

    setBanner(null);
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;

    setLoading(true);
    const result = await changePassword(current, next);
    setLoading(false);

    if (!result.ok) {
      const details = result.details?.length ? ` ${result.details.join(' • ')}` : '';
      setBanner({ type: 'error', text: `${result.error}${details}` });
      return;
    }

    setBanner({ type: 'success', text: 'Password updated.' });
    setCurrent('');
    setNext('');
    setConfirm('');
  }

  return (
    <div className="page-narrow">
      <Link to={`/profile/${currentUser.id}`} className="back-link">&larr; Back to profile</Link>

      <header className="page-header">
        <h1 className="page-title">Account settings</h1>
        <p className="page-subtitle">Update your password.</p>
      </header>

      <div className="settings-card">
        {banner && (
          <div
            className={banner.type === 'error' ? 'form-error-banner' : 'form-success-banner'}
            role={banner.type === 'error' ? 'alert' : 'status'}
          >
            {banner.text}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <Field label="Current password" error={errors.current} id="set-current">
            <input
              id="set-current"
              type="password"
              value={current}
              onChange={(e) => setCurrent(e.target.value)}
              aria-invalid={!!errors.current}
              autoComplete="current-password"
            />
          </Field>

          <Field label="New password" error={errors.next} id="set-next">
            <input
              id="set-next"
              type="password"
              value={next}
              onChange={(e) => setNext(e.target.value)}
              aria-invalid={!!errors.next}
              placeholder="At least 6 characters"
              autoComplete="new-password"
            />
          </Field>

          <Field label="Confirm new password" error={errors.confirm} id="set-confirm">
            <input
              id="set-confirm"
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              aria-invalid={!!errors.confirm}
              autoComplete="new-password"
            />
          </Field>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Updating…' : 'Update password'}
          </button>
        </form>
      </div>
    </div>
  );
}