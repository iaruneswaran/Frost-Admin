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
    <header className="sticky top-0 z-25 flex h-[60px] items-center justify-end border-b border-white/[0.08] bg-navy px-6 max-md:px-4">
      <div ref={rootRef} className="flex items-center justify-end gap-[10px]">
        {showProjectDetailsButton && onToggleProjectDetails && (
          <button
            type="button"
            className={`inline-flex h-[32px] cursor-pointer items-center gap-[6px] whitespace-nowrap rounded-full border px-3 text-[12.5px] font-medium text-[var(--navy-foreground)] transition-[background-color,border-color] duration-150 hover:border-white/30 hover:bg-white/[0.16] ${
              isProjectDetailsOpen
                ? 'border-white/[0.36] bg-white/[0.18]'
                : 'border-white/[0.16] bg-white/[0.08]'
            }`}
            onClick={onToggleProjectDetails}
            aria-expanded={isProjectDetailsOpen}
          >
            <FolderKanban size={14} strokeWidth={1.85} />
            <span>Project Details</span>
          </button>
        )}

        <div className="relative">
          <button
            type="button"
            className={`inline-flex h-[32px] cursor-pointer items-center gap-[7px] rounded-full border pr-[10px] pl-3 text-[var(--navy-foreground)] transition-[background-color,border-color] duration-150 hover:border-white/[0.28] hover:bg-white/[0.15] ${
              accountOpen
                ? 'border-white/[0.36] bg-white/[0.18]'
                : 'border-white/[0.16] bg-white/[0.08]'
            }`}
            aria-label="Login details"
            aria-expanded={accountOpen}
            onClick={() => setAccountOpen((prev) => !prev)}
          >
            <span className="flex items-center gap-[6px]">
              <span className="text-[12.5px] font-medium text-[var(--navy-foreground)]">
                {account.name}
              </span>
              <span className="text-[11.5px] text-[oklch(82%_0.02_255)] max-md:hidden">
                {account.email}
              </span>
            </span>
            <ChevronDown
              size={14}
              strokeWidth={1.75}
              className={`shrink-0 text-[oklch(82%_0.02_255)] transition-transform duration-150 ${
                accountOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {accountOpen && (
            <div className="absolute top-[calc(100%+8px)] right-0 z-40 w-full overflow-hidden rounded-[var(--radius-lg)] border border-border-default bg-surface shadow-[var(--shadow-popover)] max-md:w-[220px]">
              <div className="flex items-center gap-[10px] border-b border-border-subtle p-[14px]">
                <div className="min-w-0">
                  <div className="text-[13.5px] font-semibold text-text-primary">
                    {account.name}
                  </div>
                  <div className="truncate text-[12px] text-text-muted">
                    {account.email}
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-[10px] px-[14px] py-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[11px] text-text-muted">Role</span>
                  <span className="truncate text-[12.5px] font-medium text-text-primary">
                    {account.role}
                  </span>
                </div>
              </div>

              {onSignOut && (
                <div className="border-t border-border-subtle p-2">
                  <button
                    type="button"
                    className="flex w-full cursor-pointer items-center gap-2 rounded-[7px] border-0 bg-transparent px-[10px] py-2 text-left text-[13px] font-medium text-text-secondary transition-[background-color,color] duration-150 hover:bg-subtle hover:text-text-primary"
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
