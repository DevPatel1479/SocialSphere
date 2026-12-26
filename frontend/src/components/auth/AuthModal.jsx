import { useEffect, useState } from 'react';
import { Modal } from '../common/Modal.jsx';
import { Button } from '../common/Button.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { mapFieldErrors } from '../../utils/validators.js';

const INITIAL_FORM = {
  displayName: '',
  username: '',
  email: '',
  password: '',
};

export const AuthModal = ({ isOpen, initialMode = 'login', onClose }) => {
  const { login, signup } = useAuth();
  const { showToast } = useToast();

  const [mode, setMode] = useState(initialMode);
  const [form, setForm] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setFieldErrors({});
      setFormError('');
    }
  }, [isOpen, initialMode]);

  const handleFieldChange = (field) => (event) => {
    const value = field === 'username' ? event.target.value.toLowerCase() : event.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
    setFieldErrors((prev) => ({ ...prev, [field]: '' }));
    setFormError('');
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setFieldErrors({});
    setFormError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setFieldErrors({});
    setFormError('');

    try {
      if (mode === 'signup') {
        const user = await signup({
          displayName: form.displayName.trim(),
          username: form.username.trim(),
          email: form.email.trim(),
          password: form.password,
        });
        showToast(`Welcome to SocialSphere, @${user.username}!`, 'success');
      } else {
        const user = await login({
          email: form.email.trim(),
          password: form.password,
        });
        showToast(`Welcome back, @${user.username}!`, 'success');
      }

      setForm(INITIAL_FORM);
      onClose();
    } catch (err) {
      const mapped = mapFieldErrors(err.errors);
      setFieldErrors(mapped);
      setFormError(err.message || 'Authentication failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={mode === 'signup' ? 'Create your account' : 'Welcome back'}
    >
      <div className="auth-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'login'}
          className={`auth-tabs__btn ${mode === 'login' ? 'auth-tabs__btn--active' : ''}`}
          onClick={() => switchMode('login')}
        >
          Log In
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'signup'}
          className={`auth-tabs__btn ${mode === 'signup' ? 'auth-tabs__btn--active' : ''}`}
          onClick={() => switchMode('signup')}
        >
          Sign Up
        </button>
      </div>

      {formError && Object.keys(fieldErrors).length === 0 && (
        <div className="alert-error" role="alert">
          {formError}
        </div>
      )}

      <form className="form-stack" onSubmit={handleSubmit} noValidate>
        {mode === 'signup' && (
          <>
            <div className="form-field">
              <label htmlFor="auth-displayName" className="form-label">
                Display Name
              </label>
              <input
                id="auth-displayName"
                className="form-input"
                type="text"
                placeholder="e.g. Dev Patel"
                value={form.displayName}
                onChange={handleFieldChange('displayName')}
                autoComplete="name"
                required
              />
              {fieldErrors.displayName && (
                <p className="form-error">{fieldErrors.displayName}</p>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="auth-username" className="form-label">
                Username
              </label>
              <input
                id="auth-username"
                className="form-input"
                type="text"
                placeholder="e.g. dev_patel"
                value={form.username}
                onChange={handleFieldChange('username')}
                autoComplete="username"
                required
              />
              {fieldErrors.username && <p className="form-error">{fieldErrors.username}</p>}
            </div>
          </>
        )}

        <div className="form-field">
          <label htmlFor="auth-email" className="form-label">
            Email
          </label>
          <input
            id="auth-email"
            className="form-input"
            type="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={handleFieldChange('email')}
            autoComplete="email"
            required
          />
          {fieldErrors.email && <p className="form-error">{fieldErrors.email}</p>}
        </div>

        <div className="form-field">
          <label htmlFor="auth-password" className="form-label">
            Password
          </label>
          <input
            id="auth-password"
            className="form-input"
            type="password"
            placeholder={mode === 'signup' ? 'At least 8 characters' : 'Enter your password'}
            value={form.password}
            onChange={handleFieldChange('password')}
            autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
            required
          />
          {fieldErrors.password && <p className="form-error">{fieldErrors.password}</p>}
        </div>

        <Button type="submit" variant="primary" block loading={isSubmitting}>
          {mode === 'signup' ? 'Create Account' : 'Log In'}
        </Button>
      </form>
    </Modal>
  );
};
