import { useContext, useState } from 'react';
import { Link } from 'react-router-dom';
import { StoreContext } from '../context/StoreContext.js';
import { useLogout } from '../hooks/useLogout.js';
import { LANDING_NAV_LINKS } from '../data/landing.js';
import ThemeToggle from './ThemeToggle.jsx';

// The landing page's top bar. When logged in it shows "Dashboard" + "Logout" instead of
// "Signin" + "Signup" (renderUserUI in script.js).
export default function SiteHeader() {
  const { user } = useContext(StoreContext);
  const [menuOpen, setMenuOpen] = useState(false);
  const handleLogout = useLogout();

  return (
    <header className="site-header">
      <nav className="navbar container" aria-label="Main navigation">
        <Link className="brand" to="/" aria-label="StudyFlow home">
          <span className="brand-mark">✓</span>
          <span>Studyflow</span>
        </Link>

        <nav className={`nav-links${menuOpen ? ' open' : ''}`} id="nav-links">
          {LANDING_NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href} onClick={() => setMenuOpen(false)}>
              {link.label}
            </a>
          ))}
        </nav>

        <div className="nav-actions">
          <ThemeToggle />
          {user.isLoggedIn ? (
            <>
              <Link className="login-button" to="/dashboard">Dashboard</Link>
              <a className="logout-link" href="/" onClick={handleLogout}>Logout</a>
            </>
          ) : (
            <>
              <Link className="login-button" to="/login">Signin</Link>
              <Link className="button button-small" to="/signup">Signup <span>→</span></Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="menu-button"
          aria-label="Open navigation"
          aria-controls="nav-links"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          ☰
        </button>
      </nav>
    </header>
  );
}
