import { useState, type FormEvent } from 'react';
import { CheckCircle2, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import connectedCeoLogo from '../assets/Connected CEO LOGO.svg';
import type { AuthSession, DashboardMode, GrowthCoach } from '../types';

interface LoginViewProps {
  mode: DashboardMode;
  onLogin: (session: AuthSession) => void;
  initialEmail?: string;
  notice?: string;
  coachDirectory?: GrowthCoach[];
  coachPasswords?: Record<string, string>;
  onOpenResetLink?: (email: string, token: string) => void;
}

const KNOWN_USER_NAMES: Record<DashboardMode, Record<string, string>> = {
  admin: {
    'admin@frostatlas.io': 'Admin',
  },
  coach: {
    'priya@frostatlas.io': 'Priya Raman',
    'sarah@frostatlas.io': 'Dr. Sarah Jenkins',
    'marcus@frostatlas.io': 'Marcus Vance',
    'rahul@frostatlas.io': 'Rahul Mehta',
    'daniel@frostatlas.io': 'Daniel Okafor',
  },
};

const LOGIN_COPY: Record<
  DashboardMode,
  {
    title: string;
    subtitle: string;
    emailPlaceholder: string;
    fallbackName: string;
  }
> = {
  admin: {
    title: 'Sign in to Admin Dashboard',
    subtitle:
      'Enter your administrator credentials to manage organization requests, coaches, plans, and organizations.',
    emailPlaceholder: 'admin@frostatlas.io',
    fallbackName: 'Admin',
  },
  coach: {
    title: 'Sign in to Coach Dashboard',
    subtitle:
      'Enter your coach credentials to view and respond to incoming workspace requests.',
    emailPlaceholder: 'priya@frostatlas.io',
    fallbackName: 'Growth Coach',
  },
};

function deriveUserName(mode: DashboardMode, email: string): string {
  const normalized = email.trim().toLowerCase();
  const knownName = KNOWN_USER_NAMES[mode][normalized];
  if (knownName) return knownName;

  const localPart = normalized.split('@')[0] ?? '';
  const words = localPart
    .split(/[._-]+/)
    .map((part) => part.trim())
    .filter(Boolean);

  if (words.length === 0) return LOGIN_COPY[mode].fallbackName;

  return words
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export function LoginView({
  mode,
  onLogin,
  initialEmail = '',
  notice = '',
  coachDirectory = [],
  coachPasswords = {},
  onOpenResetLink,
}: LoginViewProps) {
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const copy = LOGIN_COPY[mode];
  const emailId = `${mode}-login-email`;
  const passwordId = `${mode}-login-password`;

  const normalizedTypedEmail = email.trim().toLowerCase();
  const matchedCoach =
    mode === 'coach'
      ? coachDirectory.find(
          (coach) => coach.email?.toLowerCase() === normalizedTypedEmail,
        )
      : undefined;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError('Please enter your email address.');
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    const normalizedEmail = trimmedEmail.toLowerCase();

    if (mode === 'coach' && matchedCoach?.status === 'deactivated') {
      setError(
        'This growth coach account has been deactivated. Contact your administrator to reactivate access.',
      );
      return;
    }

    if (mode === 'coach' && matchedCoach?.passwordSetupStatus === 'pending') {
      setError(
        'Password setup is pending for this account. Open the password setup link sent to your email first.',
      );
      return;
    }

    if (!password.trim()) {
      setError('Please enter your password.');
      return;
    }

    if (mode === 'coach') {
      const savedPassword = coachPasswords[normalizedEmail];
      if (savedPassword !== undefined && password !== savedPassword) {
        setError('Incorrect email or password.');
        return;
      }
    }

    setError('');
    onLogin({
      name: matchedCoach?.name ?? deriveUserName(mode, trimmedEmail),
      email: normalizedEmail,
    });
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
          <div className="coach-login-header">
            <h1 className="coach-login-title">{copy.title}</h1>
            <p className="coach-login-subtitle">{copy.subtitle}</p>
          </div>

          {notice && (
            <div className="coach-login-notice" role="status">
              <CheckCircle2 size={16} strokeWidth={2} />
              <span>{notice}</span>
            </div>
          )}

          <form className="coach-login-form" onSubmit={handleSubmit} noValidate>
            <div className="form-field">
              <label htmlFor={emailId} className="form-label">
                Email address
              </label>
              <div className="coach-input-wrap">
                <Mail
                  size={15}
                  strokeWidth={1.75}
                  className="coach-input-icon"
                />
                <input
                  id={emailId}
                  type="email"
                  className="form-input coach-input-with-icon"
                  placeholder={copy.emailPlaceholder}
                  autoComplete="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    if (error) setError('');
                  }}
                />
              </div>
            </div>

            <div className="form-field">
              <label htmlFor={passwordId} className="form-label">
                Password
              </label>
              <div className="coach-input-wrap">
                <Lock
                  size={15}
                  strokeWidth={1.75}
                  className="coach-input-icon"
                />
                <input
                  id={passwordId}
                  type={showPassword ? 'text' : 'password'}
                  className="form-input coach-input-with-icon coach-input-with-toggle"
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    if (error) setError('');
                  }}
                />
                <button
                  type="button"
                  className="coach-password-toggle"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? (
                    <EyeOff size={15} strokeWidth={1.75} />
                  ) : (
                    <Eye size={15} strokeWidth={1.75} />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div className="coach-login-error-row" role="alert">
                <p className="form-error">{error}</p>
                {mode === 'coach' &&
                  matchedCoach?.passwordSetupStatus === 'pending' &&
                  matchedCoach.passwordResetToken &&
                  onOpenResetLink && (
                    <button
                      type="button"
                      className="coach-inline-reset-link"
                      onClick={() =>
                        onOpenResetLink(
                          matchedCoach.email ?? normalizedTypedEmail,
                          matchedCoach.passwordResetToken ?? '',
                        )
                      }
                    >
                      Open password setup link
                    </button>
                  )}
              </div>
            )}

            <button type="submit" className="btn btn-primary coach-login-submit">
              Sign In
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
