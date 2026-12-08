import { useContext, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { StoreContext } from './context/StoreContext.js';
import { ToastContext } from './context/ToastContext.js';
import AppLayout from './components/AppLayout.jsx';
import ScrollToTop from './components/ScrollToTop.jsx';
import Landing from './pages/Landing.jsx';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Tasks from './pages/Tasks.jsx';
import Calendar from './pages/Calendar.jsx';
import Academics from './pages/Academics.jsx';
import Study from './pages/Study.jsx';
import Progress from './pages/Progress.jsx';
import Team from './pages/Team.jsx';
import AIAssistant from './pages/AIAssistant.jsx';
import Settings from './pages/Settings.jsx';
import NotFound from './pages/NotFound.jsx';

export default function App() {
  const { saveError } = useContext(StoreContext);
  const { showToast } = useContext(ToastContext);

  // Tell the user if their data couldn't be saved to localStorage.
  useEffect(() => {
    if (saveError) showToast(`⚠ ${saveError}`);
  }, [saveError, showToast]);

  return (
    <>
      <ScrollToTop />
      <Routes>
        {/* Public pages */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* App pages, drawn inside the sidebar + header layout */}
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/academics" element={<Academics />} />
          <Route path="/study" element={<Study />} />
          <Route path="/progress" element={<Progress />} />
          <Route path="/team" element={<Team />} />
          <Route path="/ai" element={<AIAssistant />} />
          <Route path="/settings" element={<Settings />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}
