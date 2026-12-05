import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AuthLayout from '../components/AuthLayout';
import IconField from '../components/IconField';
import Icon from '../components/Icon';

const INITIAL_FORM = {
  name: '',
  username: '',
  email: '',
  dateOfBirth: '',
  gender: 'male',
  password: '',
  confirm: '',
};

const today = new Date().toISOString().split('T')[0];

const FEATURES = [
  { icon: 'edit', text: 'Share posts and photos' },
  { icon: 'chat', text: 'Comment and reply in real time' },
  { icon: 'users', text: 'Follow friends and discover new people' },
];

function SignupHero() {
  return (
    <>
      <h1 className="auth-hero-title">Route Posts</h1>
      <p className="auth-hero-text">
        Join the community and start sharing your moments with friends.
      </p>

      <ul className="auth-features">
        {FEATURES.map((f) => (
          <li key={f.text}>
            <Icon name={f.icon} size={22} />
            {f.text}
          </li>
        ))}
      </ul>
    </>
  );
}

export default function SignupPage() {
  const { signup } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [banner, setBanner] = useState('');
  const [loading, setLoading] = useState(false);

  function set(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  function validate() {
    const e = {};

    if (!form.name.trim()) e.name = 'Enter your name.';

    if (!form.username.trim()) e.username = 'Choose a username.';
    else if (!/^[a-zA-Z0-9_]{3,20}$/.test(form.username))
      e.username = '3–20 characters: letters, numbers, underscore.';

    if (!form.email.trim()) e.email = 'Enter your email.';
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Enter a valid email.';

    if (!form.dateOfBirth) e.dateOfBirth = 'Pick your birth date.';
    else if (form.dateOfBirth > today) e.dateOfBirth = 'Date can’t be in the future.';

    if (!['male', 'female'].includes(form.gender)) e.gender = 'Select your gender.';

    if (!form.password) e.password = 'Choose a password.';
    else if (form.password.length < 6) e.password = 'At least 6 characters.';

    if (form.confirm !== form.password) e.confirm = 'Passwords don’t match.';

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
    const result = await signup({
      name: form.name.trim(),
      username: form.username.trim(),
      email: form.email.trim(),
      dateOfBirth: form.dateOfBirth,
      gender: form.gender,
      password: form.password,
      rePassword: form.confirm,
    });
    setLoading(false);

    if (!result.ok) {
      const details = result.details?.length ? ` ${result.details.join(' • ')}` : '';
      setBanner(`${result.error}${details}`);
      return;
    }
    navigate('/');
  }

  return (
    <AuthLayout active="signup" hero={<SignupHero />}>
      <h2 className="auth-title">Create your account</h2>
      <p className="auth-subtitle">It’s quick and easy.</p>

      {banner && (
        <div className="auth-banner" role="alert">
          {banner}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className="auth-row">
          <IconField id="su-name" label="Full name" icon="user" error={errors.name}>
            <input
              id="su-name"
              type="text"
              value={form.name}
              onChange={(e) => set('name', e.target.value)}
              aria-invalid={!!errors.name}
              placeholder="Full name"
              autoComplete="name"
            />
          </IconField>

          <IconField id="su-username" label="Username" icon="at" error={errors.username}>
            <input
              id="su-username"
              type="text"
              value={form.username}
              onChange={(e) => set('username', e.target.value)}
              aria-invalid={!!errors.username}
              placeholder="Username"
              autoComplete="username"
            />
          </IconField>
        </div>

        <IconField id="su-email" label="Email" icon="mail" error={errors.email}>
          <input
            id="su-email"
            type="email"
            value={form.email}
            onChange={(e) => set('email', e.target.value)}
            aria-invalid={!!errors.email}
            placeholder="Email"
            autoComplete="email"
          />
        </IconField>

        <div className="auth-row">
          <IconField id="su-dob" label="Date of birth" icon="calendar" error={errors.dateOfBirth}>
            <input
              id="su-dob"
              type="date"
              max={today}
              value={form.dateOfBirth}
              onChange={(e) => set('dateOfBirth', e.target.value)}
              aria-invalid={!!errors.dateOfBirth}
            />
          </IconField>

          <IconField id="su-gender" label="Gender" icon="user" error={errors.gender}>
            <select
              id="su-gender"
              value={form.gender}
              onChange={(e) => set('gender', e.target.value)}
              aria-invalid={!!errors.gender}
            >
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
          </IconField>
        </div>

        <IconField id="su-password" label="Password" icon="key" error={errors.password}>
          <input
            id="su-password"
            type="password"
            value={form.password}
            onChange={(e) => set('password', e.target.value)}
            aria-invalid={!!errors.password}
            placeholder="Password"
            autoComplete="new-password"
          />
        </IconField>

        <IconField id="su-confirm" label="Confirm password" icon="lock" error={errors.confirm}>
          <input
            id="su-confirm"
            type="password"
            value={form.confirm}
            onChange={(e) => set('confirm', e.target.value)}
            aria-invalid={!!errors.confirm}
            placeholder="Confirm password"
            autoComplete="new-password"
          />
        </IconField>

        <button type="submit" className="auth-submit" disabled={loading}>
          {loading ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <p className="auth-footer">
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </AuthLayout>
  );
}