import { useState, type FormEvent } from 'react';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import connectedCeoLogo from '../assets/Connected CEO LOGO.svg';
import type { GrowthCoach } from '../types';

interface CoachResetPasswordViewProps {
  token: string;
  email: string;
  coaches: GrowthCoach[];
  onSetPassword: (email: string, password: string) => void;
  onGoToCoachLogin: (prefillEmail?: string, notice?: string) => void;
}

export function CoachResetPasswordView({
  token,
  email,
  coaches,
  onSetPassword,
  onGoToCoachLogin,
}: CoachResetPasswordViewProps) {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');

  const normalizedEmail = email.trim().toLowerCase();
  const matchedCoach = coaches.find(
    (coach) =>
      coach.email?.toLowerCase() === normalizedEmail &&
      Boolean(token) &&
      coach.passwordResetToken === token,
  );

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!matchedCoach || !matchedCoach.email) return;

    if (newPassword.trim().length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match. Please re-enter them.');
      return;
    }

    setError('');
    onSetPassword(matchedCoach.email, newPassword);
    onGoToCoachLogin(
      matchedCoach.email,
      'Your password has been set. Sign in with your email and new password.',
    );
  };

  return (
    <div className="coach-login-page">
      <header className="coach-login-topbar">
        <img
          src={connectedCeoLogo}
          alt="Connected CEO"
          className="sidebar-logo"
        />
      </header>

      <main className="coach-login-main">
        <div className="surface-card coach-login-card">
          {!matchedCoach ? (
            <div className="coach-login-header">
              <h1 className="coach-login-title">Reset link invalid or expired</h1>
              <p className="coach-login-subtitle">
                This password setup link is no longer valid. Ask your
                administrator to resend the setup email, or sign in if you
                already set your password.
              </p>
              <button
                type="button"
                className="btn btn-primary coach-login-submit"
                style={{ marginTop: '14px' }}
                onClick={() => onGoToCoachLogin(normalizedEmail || undefined)}
              >
                Go to Coach Sign In
              </button>
            </div>
          ) : (
            <>
              <div className="coach-login-header">
                <h1 className="coach-login-title">Set your coach password</h1>
                <p className="coach-login-subtitle">
                  Welcome, <strong>{matchedCoach.name}</strong>. Create a
                  password for your Growth Coach account to activate access.
                </p>
              </div>

              <form
                className="coach-login-form"
                onSubmit={handleSubmit}
                noValidate
              >
                <div className="form-field">
                  <label htmlFor="reset-coach-email" className="form-label">
                    Email address
                  </label>
                  <div className="coach-input-wrap">
                    <Mail
                      size={15}
                      strokeWidth={1.75}
                      className="coach-input-icon"
                    />
                    <input
                      id="reset-coach-email"
                      type="email"
                      className="form-input coach-input-with-icon"
                      value={matchedCoach.email ?? ''}
                      readOnly
                      disabled
                    />
                  </div>
                </div>

                <div className="form-field">
                  <label htmlFor="reset-new-password" className="form-label">
                    New password
                  </label>
                  <div className="coach-input-wrap">
                    <Lock
                      size={15}
                      strokeWidth={1.75}
                      className="coach-input-icon"
                    />
                    <input
                      id="reset-new-password"
                      type={showNewPassword ? 'text' : 'password'}
                      className="form-input coach-input-with-icon coach-input-with-toggle"
                      placeholder="At least 6 characters"
                      autoComplete="new-password"
                      value={newPassword}
                      onChange={(event) => {
                        setNewPassword(event.target.value);
                        if (error) setError('');
                      }}
                    />
                    <button
                      type="button"
                      className="coach-password-toggle"
                      aria-label={
                        showNewPassword ? 'Hide password' : 'Show password'
                      }
                      onClick={() => setShowNewPassword((prev) => !prev)}
                    >
                      {showNewPassword ? (
                        <EyeOff size={15} strokeWidth={1.75} />
                      ) : (
                        <Eye size={15} strokeWidth={1.75} />
                      )}
                    </button>
                  </div>
                </div>

                <div className="form-field">
                  <label
                    htmlFor="reset-confirm-password"
                    className="form-label"
                  >
                    Confirm password
                  </label>
                  <div className="coach-input-wrap">
                    <Lock
                      size={15}
                      strokeWidth={1.75}
                      className="coach-input-icon"
                    />
                    <input
                      id="reset-confirm-password"
                      type={showConfirmPassword ? 'text' : 'password'}
                      className="form-input coach-input-with-icon coach-input-with-toggle"
                      placeholder="Re-enter your password"
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(event) => {
                        setConfirmPassword(event.target.value);
                        if (error) setError('');
                      }}
                    />
                    <button
                      type="button"
                      className="coach-password-toggle"
                      aria-label={
                        showConfirmPassword ? 'Hide password' : 'Show password'
                      }
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={15} strokeWidth={1.75} />
                      ) : (
                        <Eye size={15} strokeWidth={1.75} />
                      )}
                    </button>
                  </div>
                </div>

                {error && (
                  <p className="form-error" role="alert">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="btn btn-primary coach-login-submit"
                >
                  Save Password &amp; Sign In
                </button>
              </form>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
