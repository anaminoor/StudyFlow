import { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { StoreContext } from '../context/StoreContext.js';
import { TimerContext } from '../context/TimerContext.js';
import AuthLayout, { AuthSubmitButton } from '../components/AuthLayout.jsx';
import { addUserToLocalStorage } from '../utils/auth.js';
import { usePageTitle } from '../hooks/usePageTitle.js';

export default function Signup() {
  usePageTitle('Sign Up — StudyFlow');
  const { login } = useContext(StoreContext);
  const timer = useContext(TimerContext);
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);

    // addUserToLocalStorage returns a Promise: it checks the form, then saves the account.
    addUserToLocalStorage({ name, email, password })
      .then((account) => {
        timer.stop(); // a running session belongs to whoever was signed in before
        login(account);
        navigate('/dashboard');
      })
      .catch((err) => {
        setError(err.message || 'Sign up could not be completed. Please try again.');
        setIsSubmitting(false);
      });
  };

  return (
    <AuthLayout
      title="Create account"
      subtitle="Start organizing your student life today"
      footerLink={{ text: 'Already have an account?', to: '/login', label: 'Log In' }}
    >
      <form className="auth-form" noValidate onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="signup-name">Full Name</label>
          <input
            type="text"
            className="form-input"
            id="signup-name"
            placeholder="Your Name"
            autoComplete="name"
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </div>
        <div className="form-group">
          <label htmlFor="signup-email">Email Address</label>
          <input
            type="email"
            className="form-input"
            id="signup-email"
            placeholder="Your Email Address"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>
        <div className="form-group">
          <label htmlFor="signup-password">Password</label>
          <input
            type="password"
            className="form-input"
            id="signup-password"
            placeholder="At least 8 characters"
            autoComplete="new-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </div>
        {error && <div className="auth-feedback" role="alert">{error}</div>}
        <AuthSubmitButton isBusy={isSubmitting} busyLabel="Creating account…" label="Create Free Account" />
      </form>
    </AuthLayout>
  );
}
