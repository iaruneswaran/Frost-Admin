import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export interface SelectOption {
  value: string;
  label: string;
}

interface FilterSelectProps {
  ariaLabel: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  className?: string;
}

export function FilterSelect({
  ariaLabel,
  value,
  options,
  onChange,
  className,
}: FilterSelectProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  const selectedOption =
    options.find((opt) => opt.value === value) ?? options[0];

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div
      ref={rootRef}
      className={`relative ${className ? className : ''}`.trim()}
    >
      <button
        type="button"
        className={`inline-flex shrink-0 cursor-pointer items-center justify-between border bg-surface font-medium text-text-primary hover:border-border-default hover:bg-surface focus-visible:border-brand focus-visible:outline-none ${
          open ? 'border-brand' : 'border-border-default'
        } ${
          className === 'token-range-select'
            ? 'h-[32px] w-auto min-w-[116px] gap-2 rounded-full px-3 text-[12px]'
            : className === 'agent-category-select'
              ? 'h-[32px] w-full gap-[10px] rounded-[8px] px-3 text-[12.5px]'
              : 'h-[32px] w-[175px] gap-[10px] rounded-full pr-[10px] pl-3 text-[12.5px]'
        }`}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
      >
        <span className="min-w-0 flex-1 truncate text-left">
          {selectedOption?.label}
        </span>
        <ChevronDown
          size={14}
          strokeWidth={1.75}
          className={`shrink-0 text-text-muted transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          className={`absolute top-[calc(100%+6px)] right-0 z-30 flex w-max max-w-[280px] flex-col gap-[2px] rounded-[var(--radius-lg)] border border-border-default bg-surface p-1 shadow-[var(--shadow-popover)] max-md:right-auto max-md:left-0 ${
            className === 'token-range-select'
              ? 'min-w-[124px]'
              : 'min-w-full'
          }`}
          role="listbox"
          aria-label={ariaLabel}
        >
          {options.map((option) => {
            const isSelected = option.value === value;
            return (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                className={`flex w-full cursor-pointer items-center justify-between gap-[10px] rounded-[7px] border-0 px-[10px] py-2 text-left text-[13px] transition-[background-color,color] duration-120 hover:bg-subtle hover:text-text-primary ${
                  isSelected
                    ? 'bg-subtle font-medium text-text-primary'
                    : 'bg-transparent font-normal text-text-secondary'
                }`}
                onClick={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
              >
                <span className="truncate">{option.label}</span>
                {isSelected && <Check size={13} strokeWidth={2} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
