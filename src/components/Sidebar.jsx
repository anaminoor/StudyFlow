import { useContext } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { StoreContext } from '../context/StoreContext.js';
import { useLogout } from '../hooks/useLogout.js';
import ThemeToggle from './ThemeToggle.jsx';
import Icon from './Icon.jsx';

// `icon` is a name from components/Icon.jsx.
const NAV_LINKS = [
  { to: '/dashboard', icon: 'home', label: 'Dashboard' },
  { to: '/tasks', icon: 'tasks', label: 'Tasks' },
  { to: '/calendar', icon: 'calendar', label: 'Calendar' },
  { to: '/academics', icon: 'academics', label: 'Academics' },
  { to: '/study', icon: 'study', label: 'Study Sessions' },
  { to: '/progress', icon: 'progress', label: 'Progress' },
  { to: '/team', icon: 'team', label: 'Teams' },
  { to: '/ai', icon: 'sparkle', label: 'AI Assistant' },
  { to: '/settings', icon: 'settings', label: 'Settings' },
];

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
            <span className="rail-icon"><Icon name={link.icon} /></span>
            <span>{link.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-user">
        <Link className="user-avatar-btn" to="/settings">
          <div className="user-avatar">{user.avatar}</div>
          <div className="user-info">
            <strong>{user.name}</strong>
            <small>Student Plan</small>
          </div>
        </Link>
        <div className="sidebar-user-actions">
          <ThemeToggle />
          <button type="button" className="sidebar-logout" onClick={handleLogout} title="Log Out" aria-label="Log Out">
            <Icon name="logout" />
          </button>
        </div>
      </div>
    </aside>
  );
}
