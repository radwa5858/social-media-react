import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import ThemeToggle from './ThemeToggle';
import '../pages/Auth.css';

export default function AuthLayout({ active, hero, children }) {
  const { theme } = useTheme();

  return (
    <div className="auth-shell" data-theme={theme === 'dark' ? 'dark' : 'light'}>
      <header className="auth-nav">
        <div className="auth-nav-inner">
          <Link to="/" className="auth-brand">
            <span className="auth-logo" aria-hidden="true">ROUTE</span>
            Route Posts
          </Link>

          <nav className="auth-nav-links" aria-label="Account">
            <ThemeToggle />
            <Link to="/signup">Register</Link>
            <Link to="/login">Login</Link>
          </nav>
        </div>
      </header>

      <main className="auth-main">
        <section className="auth-hero">{hero}</section>

        <section className="auth-card">
          <div className="auth-tabs" role="tablist">
            <Link
              to="/login"
              role="tab"
              aria-selected={active === 'login'}
              className={`auth-tab${active === 'login' ? ' active' : ''}`}
            >
              Login
            </Link>
            <Link
              to="/signup"
              role="tab"
              aria-selected={active === 'signup'}
              className={`auth-tab${active === 'signup' ? ' active' : ''}`}
            >
              Register
            </Link>
          </div>

          {children}
        </section>
      </main>
    </div>
  );
}