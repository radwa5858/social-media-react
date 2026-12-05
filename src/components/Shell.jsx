import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationsContext';
import { useTheme } from '../context/ThemeContext';
import Avatar from './Avatar';
import Icon from './Icon';
import './Shell.css';

export default function Shell({ children }) {
  const { currentUser, logout } = useAuth();
  const { unreadCount } = useNotifications();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  const isDark = theme === 'dark';
  const unread = currentUser ? unreadCount(currentUser.id) : 0;

  const tabs = [
    { to: '/', label: 'Feed', icon: 'home', end: true },
    { to: `/profile/${currentUser?.id}`, label: 'Profile', icon: 'user' },
    { to: '/notifications', label: 'Notifications', icon: 'bell', badge: unread },
  ];

  useEffect(() => {
    if (!menuOpen) return undefined;

    function handlePointerDown(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    }

    function handleKeyDown(e) {
      if (e.key === 'Escape') setMenuOpen(false);
    }

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  function handleLogout() {
    setMenuOpen(false);
    logout();
    navigate('/login');
  }

  return (
    <div className="shell" data-theme={isDark ? 'dark' : 'light'}>
      <header className="shell-nav">
        <div className="shell-nav-inner">
          <Link to="/" className="shell-brand">
            <span className="shell-logo" aria-hidden="true">ROUTE</span>
            <span className="shell-brand-name">Route Posts</span>
          </Link>

          <nav className="shell-tabs" aria-label="Main">
            {tabs.map((tab) => (
              <NavLink
                key={tab.label}
                to={tab.to}
                end={tab.end}
                className={({ isActive }) => `shell-tab${isActive ? ' active' : ''}`}
              >
                <span className="shell-tab-icon">
                  <Icon name={tab.icon} size={19} />
                  {tab.badge > 0 && (
                    <span className="shell-badge">{tab.badge > 99 ? '99+' : tab.badge}</span>
                  )}
                </span>
                <span className="shell-tab-label">{tab.label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="shell-user-wrap" ref={menuRef}>
            <button
              type="button"
              className="shell-user"
              onClick={() => setMenuOpen((open) => !open)}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
            >
              <Avatar user={currentUser} size={32} />
              <span className="shell-user-name">{currentUser?.name}</span>
              <Icon name="menu" size={18} />
            </button>

            {menuOpen && (
              <div className="shell-menu" role="menu">
                <div className="shell-menu-head">
                  <strong>{currentUser?.name}</strong>
                  <span>@{currentUser?.username}</span>
                </div>

                <Link
                  to={`/profile/${currentUser?.id}`}
                  className="shell-menu-item"
                  role="menuitem"
                  onClick={() => setMenuOpen(false)}
                >
                  <Icon name="user" size={17} />
                  My profile
                </Link>

                <Link
                  to="/settings"
                  className="shell-menu-item"
                  role="menuitem"
                  onClick={() => setMenuOpen(false)}
                >
                  <Icon name="settings" size={17} />
                  Settings
                </Link>

                <button type="button" className="shell-menu-item" role="menuitem" onClick={toggleTheme}>
                  <Icon name={isDark ? 'sun' : 'moon'} size={17} />
                  {isDark ? 'Light mode' : 'Dark mode'}
                </button>

                <button
                  type="button"
                  className="shell-menu-item danger"
                  role="menuitem"
                  onClick={handleLogout}
                >
                  <Icon name="logout" size={17} />
                  Log out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="shell-main">{children}</main>
    </div>
  );
}