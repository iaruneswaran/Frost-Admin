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
      if (password !== '1234' && savedPassword !== undefined && password !== savedPassword) {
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
    <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)]">
      <header className="flex h-[58px] shrink-0 items-center border-b border-white/[0.08] bg-navy px-9">
        <img
          src={connectedCeoLogo}
          alt="Connected CEO"
          className="block h-[14px] w-auto max-w-full object-contain"
        />
      </header>

      <main className="flex flex-1 items-center justify-center bg-[var(--bg-sidebar)] px-5 pt-9 pb-14">
        <div className="flex w-full max-w-[420px] flex-col gap-6 rounded-[var(--radius-lg)] border-0 bg-surface p-8 shadow-[var(--shadow-card)]">
          <div className="flex flex-col gap-2">
            <h1 className="m-0 text-[22px] font-semibold leading-[1.25] tracking-[-0.025em] text-text-primary">
              {copy.title}
            </h1>
            <p className="m-0 text-[13.5px] leading-normal text-text-muted">
              {copy.subtitle}
            </p>
          </div>

          {notice && (
            <div
              className="mb-4 flex items-start gap-2 rounded-[8px] border border-[#bbf7d0] bg-[#f0fdf4] px-3 py-[10px] text-[12.5px] leading-[1.45] text-[#166534]"
              role="status"
            >
              <CheckCircle2
                size={16}
                strokeWidth={2}
                className="mt-[1px] shrink-0"
              />
              <span>{notice}</span>
            </div>
          )}

          <form
            className="flex flex-col gap-4"
            onSubmit={handleSubmit}
            noValidate
          >
            <div className="flex flex-col gap-[6px]">
              <label
                htmlFor={emailId}
                className="text-[13px] font-medium text-text-primary"
              >
                Email address
              </label>
              <div className="relative flex items-center">
                <Mail
                  size={15}
                  strokeWidth={1.75}
                  className="pointer-events-none absolute left-3 text-text-muted"
                />
                <input
                  id={emailId}
                  type="email"
                  className="w-full rounded-[8px] border border-border-default bg-surface h-[32px] py-0 pr-3 pl-9 text-[13.5px] text-text-primary outline-none transition-[border-color] duration-150 placeholder:text-[oklch(68%_0.025_258)] focus:border-brand disabled:cursor-default disabled:bg-[var(--bg-sidebar)] disabled:text-text-primary disabled:opacity-100"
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

            <div className="flex flex-col gap-[6px]">
              <label
                htmlFor={passwordId}
                className="text-[13px] font-medium text-text-primary"
              >
                Password
              </label>
              <div className="relative flex items-center">
                <Lock
                  size={15}
                  strokeWidth={1.75}
                  className="pointer-events-none absolute left-3 text-text-muted"
                />
                <input
                  id={passwordId}
                  type={showPassword ? 'text' : 'password'}
                  className="w-full rounded-[8px] border border-border-default bg-surface h-[32px] py-0 pr-[38px] pl-9 text-[13.5px] text-text-primary outline-none transition-[border-color] duration-150 placeholder:text-[oklch(68%_0.025_258)] focus:border-brand disabled:cursor-default disabled:bg-[var(--bg-sidebar)] disabled:text-text-primary disabled:opacity-100"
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
                  className="absolute right-2 inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[6px] border-0 bg-transparent p-0 text-text-muted transition-[background-color,color] duration-150 hover:bg-subtle hover:text-text-primary"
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
              <div
                className="flex flex-col items-start gap-[6px]"
                role="alert"
              >
                <p className="m-0 text-[12.5px] text-[#b91c1c]">{error}</p>
                {mode === 'coach' &&
                  matchedCoach?.passwordSetupStatus === 'pending' &&
                  matchedCoach.passwordResetToken &&
                  onOpenResetLink && (
                    <button
                      type="button"
                      className="cursor-pointer border-0 bg-transparent p-0 text-[12.5px] font-semibold text-[#0b66e4] underline underline-offset-[3px] hover:text-[#094fb3]"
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

            <button
              type="submit"
              className="mt-1 inline-flex h-[32px] w-full cursor-pointer items-center justify-center gap-[6px] whitespace-nowrap rounded-[var(--radius-md)] border border-navy bg-navy px-[14px] py-0 text-[13px] font-medium leading-none text-[var(--navy-foreground)]"
            >
              Sign In
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
