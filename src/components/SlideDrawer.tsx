import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface SlideDrawerProps {
  open: boolean;
  onClose: () => void;
  side: 'left' | 'right';
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function SlideDrawer({
  open,
  onClose,
  side,
  title,
  subtitle,
  children,
  footer,
}: SlideDrawerProps) {
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex bg-[oklch(20%_0.04_255_/_0.28)] ${
        side === 'right' ? 'justify-end' : 'justify-start'
      }`}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className={`flex h-full w-full max-w-[460px] flex-col bg-surface shadow-[var(--shadow-popover)] ${
          side === 'right'
            ? 'border-l border-border-default animate-[slideFromRight_0.18s_ease-out]'
            : 'border-r border-border-default animate-[slideFromLeft_0.18s_ease-out]'
        }`}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-border-subtle px-6 py-5">
          <div>
            <h2 className="m-0 text-[16px] font-semibold tracking-[-0.015em] text-text-primary">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-[2px] mb-0 text-[12.5px] text-text-muted">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            className="inline-flex h-[32px] w-[32px] shrink-0 cursor-pointer items-center justify-center rounded-[8px] border border-border-default bg-surface text-text-muted transition-[background-color,color] duration-150 hover:bg-subtle hover:text-text-primary"
            onClick={onClose}
            aria-label="Close panel"
          >
            <X size={16} strokeWidth={1.75} />
          </button>
        </div>

        <div className="flex flex-1 flex-col gap-[18px] overflow-y-auto px-6 py-[22px]">
          {children}
        </div>

        {footer && (
          <div className="flex items-center justify-end gap-[10px] border-t border-border-subtle bg-surface px-6 py-4">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
