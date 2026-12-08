import { useContext } from 'react';
import { Link } from 'react-router-dom';
import { StoreContext } from '../context/StoreContext.js';
import ThemeToggle from '../components/ThemeToggle.jsx';
import { usePageTitle } from '../hooks/usePageTitle.js';

// Shown for any URL that doesn't match a page (the "*" route in App.jsx).
export default function NotFound() {
  usePageTitle('Page Not Found — StudyFlow');
  const { user } = useContext(StoreContext);
  return (
    <div className="auth-wrapper">
      <div className="not-found-card" style={{ maxWidth: 500, width: '100%', position: 'relative' }}>
        <ThemeToggle style={{ position: 'absolute', right: 16, top: 16 }} />
        <h1>404</h1>
        <h2>Oops! Page Graduated Early</h2>
        <p style={{ color: 'var(--muted)', marginBottom: 24 }}>
          The page you are looking for doesn't exist or has been moved.
        </p>
        <Link className="button button-primary button-small" to={user.isLoggedIn ? '/dashboard' : '/'}>
          {user.isLoggedIn ? 'Back to Dashboard' : 'Back to Home'} <span>→</span>
        </Link>
      </div>
    </div>
  );
}
