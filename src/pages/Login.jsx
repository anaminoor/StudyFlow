import { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { StoreContext } from '../context/StoreContext.js';
import { TimerContext } from '../context/TimerContext.js';
import { ToastContext } from '../context/ToastContext.js';
import AuthLayout, { AuthSubmitButton } from '../components/AuthLayout.jsx';
import { validateLoginCredentials } from '../utils/auth.js';
import { DEMO_ACCOUNT } from '../data/defaults.js';
import { usePageTitle } from '../hooks/usePageTitle.js';

export default function Login() {
  usePageTitle('Sign In — StudyFlow');
  const { login } = useContext(StoreContext);
  const { showToast } = useContext(ToastContext);
  const timer = useContext(TimerContext);
  const navigate = useNavigate();

  // The form starts filled in with the demo account, as before.
  const [email, setEmail] = useState(DEMO_ACCOUNT.email);
  const [password, setPassword] = useState(DEMO_ACCOUNT.password);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);

    // validateLoginCredentials returns a Promise (see utils/auth.js).
    validateLoginCredentials(email, password)
      .then((account) => {
        timer.stop(); // a running session belongs to whoever was signed in before
        login(account);
        navigate('/dashboard');
      })
      .catch((err) => {
        setError(err.message || 'Login could not be completed. Please try again.');
        setIsSubmitting(false);
      });
  };

  const handleForgotPassword = (event) => {
    event.preventDefault();
    showToast('Password reset link sent! ✉');
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to your StudyFlow workspace"
      footerLink={{ text: "Don't have an account?", to: '/signup', label: 'Sign Up' }}
    >
      <form className="auth-form" noValidate onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="login-email">Email Address</label>
          <input
            type="email"
            className="form-input"
            id="login-email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>
        <div className="form-group">
          <label htmlFor="login-password">Password</label>
          <input
            type="password"
            className="form-input"
            id="login-password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </div>
        <div className="form-options">
          <label><input type="checkbox" defaultChecked /> Remember me</label>
          <a href="#" onClick={handleForgotPassword}>Forgot password?</a>
        </div>
        {error && <div className="auth-feedback" role="alert">{error}</div>}
        <AuthSubmitButton isBusy={isSubmitting} busyLabel="Logging in…" label="Log In" />
      </form>
    </AuthLayout>
  );
}
