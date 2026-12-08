import { useContext } from 'react';
import { StoreContext } from '../context/StoreContext.js';
import { ToastContext } from '../context/ToastContext.js';

// The 🌙 / ☀️ button. `style` is optional (the login and 404 pages position it in a corner).
export default function ThemeToggle({ style }) {
  const { user, toggleTheme } = useContext(StoreContext);
  const { showToast } = useContext(ToastContext);
  const isDark = user.preferences.theme === 'dark';
  const label = isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode';

  const handleClick = () => {
    toggleTheme();
    showToast(`Switched to ${isDark ? 'Light' : 'Dark'} mode 🌗`);
  };

  return (
    <button type="button" className="theme-toggle-btn" onClick={handleClick} title={label} aria-label={label} style={style}>
      {isDark ? '☀️' : '🌙'}
    </button>
  );
}
