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

  const inputCls =
    'w-full rounded-[8px] border border-border-default bg-surface h-[32px] py-0 pr-[38px] pl-9 text-[13.5px] text-text-primary outline-none transition-[border-color] duration-150 placeholder:text-[oklch(68%_0.025_258)] focus:border-brand disabled:cursor-default disabled:bg-[var(--bg-sidebar)] disabled:text-text-primary disabled:opacity-100';
  const toggleBtnCls =
    'absolute right-2 inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[6px] border-0 bg-transparent p-0 text-text-muted transition-[background-color,color] duration-150 hover:bg-subtle hover:text-text-primary';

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
          {!matchedCoach ? (
            <div className="flex flex-col gap-2">
              <h1 className="m-0 text-[22px] font-semibold leading-[1.25] tracking-[-0.025em] text-text-primary">
                Reset link invalid or expired
              </h1>
              <p className="m-0 text-[13.5px] leading-normal text-text-muted">
                This password setup link is no longer valid. Ask your
                administrator to resend the setup email, or sign in if you
                already set your password.
              </p>
              <button
                type="button"
                className="mt-[14px] inline-flex h-[32px] w-full cursor-pointer items-center justify-center gap-[6px] whitespace-nowrap rounded-[var(--radius-md)] border border-navy bg-navy px-[14px] py-0 text-[13px] font-medium leading-none text-[var(--navy-foreground)]"
                onClick={() => onGoToCoachLogin(normalizedEmail || undefined)}
              >
                Go to Coach Sign In
              </button>
            </div>
          ) : (
            <>
              <div className="flex flex-col gap-2">
                <h1 className="m-0 text-[22px] font-semibold leading-[1.25] tracking-[-0.025em] text-text-primary">
                  Set your coach password
                </h1>
                <p className="m-0 text-[13.5px] leading-normal text-text-muted">
                  Welcome, <strong>{matchedCoach.name}</strong>. Create a
                  password for your Growth Coach account to activate access.
                </p>
              </div>

              <form
                className="flex flex-col gap-4"
                onSubmit={handleSubmit}
                noValidate
              >
                <div className="flex flex-col gap-[6px]">
                  <label
                    htmlFor="reset-coach-email"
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
                      id="reset-coach-email"
                      type="email"
                      className="w-full rounded-[8px] border border-border-default bg-surface h-[32px] py-0 pr-3 pl-9 text-[13.5px] text-text-primary outline-none transition-[border-color] duration-150 focus:border-brand disabled:cursor-default disabled:bg-[var(--bg-sidebar)] disabled:text-text-primary disabled:opacity-100"
                      value={matchedCoach.email ?? ''}
                      readOnly
                      disabled
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-[6px]">
                  <label
                    htmlFor="reset-new-password"
                    className="text-[13px] font-medium text-text-primary"
                  >
                    New password
                  </label>
                  <div className="relative flex items-center">
                    <Lock
                      size={15}
                      strokeWidth={1.75}
                      className="pointer-events-none absolute left-3 text-text-muted"
                    />
                    <input
                      id="reset-new-password"
                      type={showNewPassword ? 'text' : 'password'}
                      className={inputCls}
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
                      className={toggleBtnCls}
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

                <div className="flex flex-col gap-[6px]">
                  <label
                    htmlFor="reset-confirm-password"
                    className="text-[13px] font-medium text-text-primary"
                  >
                    Confirm password
                  </label>
                  <div className="relative flex items-center">
                    <Lock
                      size={15}
                      strokeWidth={1.75}
                      className="pointer-events-none absolute left-3 text-text-muted"
                    />
                    <input
                      id="reset-confirm-password"
                      type={showConfirmPassword ? 'text' : 'password'}
                      className={inputCls}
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
                      className={toggleBtnCls}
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
                  <p className="m-0 text-[12.5px] text-[#b91c1c]" role="alert">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="mt-1 inline-flex h-[32px] w-full cursor-pointer items-center justify-center gap-[6px] whitespace-nowrap rounded-[var(--radius-md)] border border-navy bg-navy px-[14px] py-0 text-[13px] font-medium leading-none text-[var(--navy-foreground)]"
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
