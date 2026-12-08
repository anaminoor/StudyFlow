import { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { StoreContext } from '../context/StoreContext.js';
import { TimerContext } from '../context/TimerContext.js';

// Returns a click handler that logs out and goes back to the landing page.
// The Pomodoro timer is stopped first, so a running session isn't saved after logging out.
export function useLogout() {
  const { logout } = useContext(StoreContext);
  const timer = useContext(TimerContext);
  const navigate = useNavigate();

  return (event) => {
    event?.preventDefault();
    timer.stop();
    logout();
    navigate('/');
  };
}
