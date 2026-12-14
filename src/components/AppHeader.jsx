import { useContext } from 'react';
import { useLocation } from 'react-router-dom';
import { TaskModalContext } from '../context/TaskModalContext.js';
import { useLogout } from '../hooks/useLogout.js';
import GlobalSearch from './GlobalSearch.jsx';
import ThemeToggle from './ThemeToggle.jsx';
import Icon from './Icon.jsx';

export default function AppHeader({ searchQuery, onSearchChange }) {
  const { openTaskModal } = useContext(TaskModalContext);
  const { pathname } = useLocation();
  const handleLogout = useLogout();

  return (
    <header className="app-header">
      <div className="app-header-inner">
        <GlobalSearch query={searchQuery} onQueryChange={onSearchChange} />
        <div className="header-actions">
          <ThemeToggle />
          <button type="button" className="button button-primary button-small" onClick={() => openTaskModal()}>
            {pathname === '/team' ? '+ Assign Task' : '+ New Task'}
          </button>
          <a className="logout-link" href="/" onClick={handleLogout}>
            <Icon name="logout" size={16} /> Log Out
          </a>
        </div>
      </div>
    </header>
  );
}
