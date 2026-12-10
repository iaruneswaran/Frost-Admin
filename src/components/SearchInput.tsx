import { Search, X } from 'lucide-react';

interface SearchInputProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  variant?: 'default' | 'header';
  /** Overrides the header variant's default height class. */
  heightClassName?: string;
}

export function SearchInput({
  id,
  value,
  onChange,
  placeholder = 'Search...',
  variant = 'default',
  heightClassName = 'h-[32px]',
}: SearchInputProps) {
  const isHeader = variant === 'header';

  return (
    <div
      className={`relative flex items-center ${isHeader ? 'mt-0' : 'mt-[2px]'}`}
    >
      <Search
        size={14}
        strokeWidth={1.75}
        className="pointer-events-none absolute left-[11px] text-text-muted"
      />
      <input
        id={id}
        type="text"
        className={`w-full border border-border-default bg-surface text-text-primary outline-none transition-[border-color] duration-150 placeholder:text-[oklch(68%_0.025_258)] focus:border-brand disabled:cursor-default disabled:bg-[var(--bg-sidebar)] disabled:text-text-primary disabled:opacity-100 ${
          isHeader
            ? `${heightClassName} rounded-full px-8 py-0 text-[12.5px] shadow-[var(--shadow-xs)]`
            :'rounded-[8px] px-8 h-[32px] py-0 text-[13.5px]'
        }`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
      {value && (
        <button
          type="button"
          className="absolute right-2 inline-flex h-[22px] w-[22px] cursor-pointer items-center justify-center rounded-[4px] border-0 bg-transparent p-0 text-text-muted hover:bg-subtle hover:text-text-primary"
          onClick={() => onChange('')}
          aria-label="Clear search"
        >
          <X size={13} strokeWidth={2} />
        </button>
      )}
    </div>
  );
}
