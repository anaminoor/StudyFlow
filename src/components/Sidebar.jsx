import { useContext } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { StoreContext } from '../context/StoreContext.js';
import { useLogout } from '../hooks/useLogout.js';
import ThemeToggle from './ThemeToggle.jsx';

const NAV_LINKS = [
  { to: '/dashboard', icon: '⌂', label: 'Dashboard' },
  { to: '/tasks', icon: '✓', label: 'Tasks' },
  { to: '/calendar', icon: '▣', label: 'Calendar' },
  { to: '/academics', icon: '◎', label: 'Academics' },
  { to: '/study', icon: '◷', label: 'Study Sessions' },
  { to: '/progress', icon: '📊', label: 'Progress' },
  { to: '/team', icon: '👥', label: 'Teams' },
  { to: '/ai', icon: '✦', label: 'AI Assistant' },
  { to: '/settings', icon: '⚙', label: 'Settings' },
];

const LOGOUT_BUTTON_STYLE = {
  border: 0,
  background: 'transparent',
  cursor: 'pointer',
  fontSize: 16,
  color: 'crimson',
  padding: 6,
};

export default function Sidebar() {
  const { user } = useContext(StoreContext);
  const handleLogout = useLogout();

  return (
    <aside className="sidebar-rail">
      <Link className="sidebar-brand" to="/">
        <div className="brand-mark">✓</div>
        <span>Studyflow</span>
      </Link>

      <nav className="sidebar-nav">
        {/* NavLink adds the "active" class to the link for the current page. */}
        {NAV_LINKS.map((link) => (
          <NavLink key={link.to} className="sidebar-link" to={link.to}>
            <span className="rail-icon" aria-hidden="true">{link.icon}</span>
            <span>{link.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-user">
        <Link className="user-avatar-btn" to="/settings" style={{ flex: 1 }}>
          <div className="user-avatar">{user.avatar}</div>
          <div className="user-info">
            <strong>{user.name}</strong>
            <small>Student Plan</small>
          </div>
        </Link>
        <div className="sidebar-user-actions">
          <ThemeToggle />
          <button type="button" onClick={handleLogout} title="Log Out" aria-label="Log Out" style={LOGOUT_BUTTON_STYLE}>
            🚪
          </button>
        </div>
      </div>
    </aside>
  );
}
