import { useEffect, useRef, useState } from 'react';
import { ChevronDown, FolderKanban, LogOut } from 'lucide-react';
import type { AuthSession, DashboardMode } from '../types';

interface TopHeaderProps {
  mode: DashboardMode;
  session?: AuthSession | null;
  onSignOut?: () => void;
  showProjectDetailsButton?: boolean;
  isProjectDetailsOpen?: boolean;
  onToggleProjectDetails?: () => void;
}

export function TopHeader({
  mode,
  session,
  onSignOut,
  showProjectDetailsButton = false,
  isProjectDetailsOpen = false,
  onToggleProjectDetails,
}: TopHeaderProps) {
  const [accountOpen, setAccountOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!accountOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setAccountOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setAccountOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [accountOpen]);

  const account =
    mode === 'coach'
      ? {
          name: session?.name ?? 'Priya Raman',
          role: 'Growth Coach',
          email: session?.email ?? 'priya@frostatlas.io',
        }
      : {
          name: session?.name ?? 'Admin',
          role: 'Administrator',
          email: session?.email ?? 'admin@frostatlas.io',
        };

  return (
    <header className="top-header">
      <div ref={rootRef} className="top-header-actions">
        {showProjectDetailsButton && onToggleProjectDetails && (
          <button
            type="button"
            className={`top-header-details-btn ${isProjectDetailsOpen ? 'active' : ''}`}
            onClick={onToggleProjectDetails}
            aria-expanded={isProjectDetailsOpen}
          >
            <FolderKanban size={14} strokeWidth={1.85} />
            <span>Project Details</span>
          </button>
        )}

        <div className="header-menu-wrap">
          <button
            type="button"
            className={`account-trigger ${accountOpen ? 'open' : ''}`}
            aria-label="Login details"
            aria-expanded={accountOpen}
            onClick={() => setAccountOpen((prev) => !prev)}
          >
            <span className="account-trigger-meta">
              <span className="account-trigger-name">{account.name}</span>
              <span className="account-trigger-email">{account.email}</span>
            </span>
            <ChevronDown
              size={14}
              strokeWidth={1.75}
              className={`select-chevron ${accountOpen ? 'open' : ''}`}
            />
          </button>

          {accountOpen && (
            <div className="header-popover account-popover">
              <div className="account-popover-header">
                <div className="account-popover-identity">
                  <div className="account-popover-name">{account.name}</div>
                  <div className="account-popover-email">{account.email}</div>
                </div>
              </div>

              <div className="account-popover-details">
                <div className="account-detail-row">
                  <span className="meta-label">Role</span>
                  <span className="meta-value">{account.role}</span>
                </div>
              </div>

              {onSignOut && (
                <div className="account-popover-footer">
                  <button
                    type="button"
                    className="popover-signout-btn"
                    onClick={() => {
                      setAccountOpen(false);
                      onSignOut();
                    }}
                  >
                    <LogOut size={14} strokeWidth={1.75} />
                    <span>Sign out</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
