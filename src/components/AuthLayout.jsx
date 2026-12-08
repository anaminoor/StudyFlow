import { Link } from 'react-router-dom';
import ThemeToggle from './ThemeToggle.jsx';

const TOGGLE_STYLE = { position: 'absolute', right: 0, top: 0 };
const FOOTER_STYLE = { textAlign: 'center', marginTop: 20, fontSize: 13, color: 'var(--muted)' };
const FOOTER_LINK_STYLE = { color: 'var(--blue)', fontWeight: 600, textDecoration: 'none' };
const HOME_LINK_STYLE = { color: 'steelblue', textDecoration: 'none' };
const SUBMIT_STYLE = { width: '100%', marginTop: 10 };

// The centred card used by the Login and Sign Up pages.
// footerLink: { text: "Don't have an account?", to: '/signup', label: 'Sign Up' }
export default function AuthLayout({ title, subtitle, footerLink, children }) {
  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <div className="auth-header" style={{ position: 'relative' }}>
          <ThemeToggle style={TOGGLE_STYLE} />
          <Link className="brand-mark" to="/" style={{ textDecoration: 'none' }} aria-label="StudyFlow home">✓</Link>
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>

        {children}

        <div style={FOOTER_STYLE}>
          {footerLink.text}{' '}
          <Link to={footerLink.to} style={FOOTER_LINK_STYLE}>{footerLink.label}</Link>
          {' | '}
          <Link to="/" style={HOME_LINK_STYLE}>Back to Home</Link>
        </div>
      </div>
    </div>
  );
}

// Full-width submit button that shows `busyLabel` while the form is being checked.
export function AuthSubmitButton({ isBusy, busyLabel, label }) {
  return (
    <button type="submit" className="button button-primary" style={SUBMIT_STYLE} disabled={isBusy}>
      {isBusy ? busyLabel : <>{label} <span>→</span></>}
    </button>
  );
}
