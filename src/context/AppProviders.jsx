import StoreProvider from './StoreProvider.jsx';
import ToastProvider from './ToastProvider.jsx';
import ConfirmProvider from './ConfirmProvider.jsx';
import TimerProvider from './TimerProvider.jsx';

// All app-wide providers in one place (used by main.jsx).
// Order matters: the timer uses the store and toasts, so it sits inside them.
export default function AppProviders({ children }) {
  return (
    <StoreProvider>
      <ToastProvider>
        <ConfirmProvider>
          <TimerProvider>{children}</TimerProvider>
        </ConfirmProvider>
      </ToastProvider>
    </StoreProvider>
  );
}
