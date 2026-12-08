import { useContext, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { StoreContext } from '../context/StoreContext.js';
import TaskModalProvider from '../context/TaskModalProvider.jsx';
import Sidebar from './Sidebar.jsx';
import AppHeader from './AppHeader.jsx';
import DeadlineReminders from './DeadlineReminders.jsx';

// The frame around every signed-in page: sidebar, header, reminders, and the task popup.
// <Outlet /> is where the current page (Dashboard, Tasks, ...) is drawn.
export default function AppLayout() {
  const { user, justLoggedOut } = useContext(StoreContext);
  // The header search text. Pages can read it with useOutletContext() (the Tasks page filters by it).
  const [searchQuery, setSearchQuery] = useState('');

  // Protected route: the app pages are for signed-in users only. Anyone else is sent to the
  // login page, except right after "Log Out", which goes back to the home page.
  if (!user.isLoggedIn) return <Navigate to={justLoggedOut ? '/' : '/login'} replace />;

  return (
    <TaskModalProvider>
      <div className="app-shell">
        <Sidebar />
        <div className="app-main">
          <AppHeader searchQuery={searchQuery} onSearchChange={setSearchQuery} />
          <main className="app-content">
            <DeadlineReminders />
            <Outlet context={{ searchQuery }} />
          </main>
        </div>
      </div>
    </TaskModalProvider>
  );
}
