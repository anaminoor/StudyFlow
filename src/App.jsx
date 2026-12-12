import { Suspense, lazy, useContext, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { StoreContext } from './context/StoreContext.js';
import { ToastContext } from './context/ToastContext.js';
import AppLayout from './components/AppLayout.jsx';
import LoadingSpinner from './components/LoadingSpinner.jsx';
import ScrollToTop from './components/ScrollToTop.jsx';
import Landing from './pages/Landing.jsx';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import NotFound from './pages/NotFound.jsx';

// Lazy loading (code splitting): each app page is built into its own file, which is only
// downloaded the first time that page is opened. <Suspense> shows a spinner meanwhile.
// The public pages above are loaded straight away, because visitors see them first.
const Dashboard = lazy(() => import('./pages/Dashboard.jsx'));
const Tasks = lazy(() => import('./pages/Tasks.jsx'));
const TaskDetail = lazy(() => import('./pages/TaskDetail.jsx'));
const Calendar = lazy(() => import('./pages/Calendar.jsx'));
const Academics = lazy(() => import('./pages/Academics.jsx'));
const Study = lazy(() => import('./pages/Study.jsx'));
const Progress = lazy(() => import('./pages/Progress.jsx'));
const Team = lazy(() => import('./pages/Team.jsx'));
const AIAssistant = lazy(() => import('./pages/AIAssistant.jsx'));
const Settings = lazy(() => import('./pages/Settings.jsx'));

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
      <Suspense fallback={<LoadingSpinner />}>
        <Routes>
          {/* Public pages */}
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          {/* App pages, drawn inside the sidebar + header layout */}
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/tasks" element={<Tasks />} />
            {/* Dynamic route: ":taskId" matches any task id, e.g. /tasks/t1 (read with useParams) */}
            <Route path="/tasks/:taskId" element={<TaskDetail />} />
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
      </Suspense>
    </>
  );
}
