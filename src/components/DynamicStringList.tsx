import { Plus, Trash2 } from 'lucide-react';

interface DynamicStringListProps {
  label: string;
  items: string[];
  onChange: (nextItems: string[]) => void;
  placeholder: string;
  placeholders?: string[];
  maxLength?: number;
  addLabel: string;
  hint?: string;
  disabled?: boolean;
}

export function DynamicStringList({
  label,
  items,
  onChange,
  placeholder,
  placeholders,
  maxLength,
  addLabel,
  hint,
  disabled = false,
}: DynamicStringListProps) {
  const handleItemChange = (index: number, value: string) => {
    const next = [...items];
    next[index] = value;
    onChange(next);
  };

  const handleRemove = (index: number) => {
    if (items.length <= 1) {
      onChange(['']);
      return;
    }
    onChange(items.filter((_, idx) => idx !== index));
  };

  const handleAdd = () => {
    onChange([...items, '']);
  };

  return (
    <div className="flex flex-col gap-[6px]">
      <label className="text-[13px] font-medium text-text-primary">
        {label}
      </label>
      {hint && <span className="text-[12px] text-text-muted">{hint}</span>}
      <div className="flex flex-col gap-2">
        {disabled && items.length === 0 ? (
          <span className="text-[12px] text-text-muted">None added.</span>
        ) : (
          items.map((item, index) => (
            <div key={index} className="flex items-center gap-2">
              <input
                type="text"
                className="w-full rounded-[8px] border border-border-default bg-surface px-3 h-[32px] py-0 text-[13.5px] text-text-primary outline-none transition-[border-color] duration-150 placeholder:text-[oklch(68%_0.025_258)] focus:border-brand disabled:cursor-default disabled:bg-[var(--bg-sidebar)] disabled:text-text-primary disabled:opacity-100"
                maxLength={maxLength}
                value={item}
                disabled={disabled}
                onChange={(e) => handleItemChange(index, e.target.value)}
                placeholder={placeholders?.[index] ?? placeholder}
              />
              {!disabled && (
                <button
                  type="button"
                  className="inline-flex h-[32px] w-[32px] shrink-0 cursor-pointer items-center justify-center rounded-[8px] border border-border-default bg-surface text-text-muted transition-[background-color,color] duration-150 hover:bg-subtle hover:text-text-primary"
                  onClick={() => handleRemove(index)}
                  aria-label={`Remove ${label} item`}
                  title="Remove item"
                >
                  <Trash2 size={14} strokeWidth={1.75} />
                </button>
              )}
            </div>
          ))
        )}
      </div>
      {!disabled && maxLength !== undefined && (
        <span className="text-[12px] text-text-muted">
          Maximum {maxLength} characters per item
        </span>
      )}
      {!disabled && (
        <div>
          <button
            type="button"
            className="inline-flex min-h-[32px] cursor-pointer items-center justify-center gap-[6px] whitespace-nowrap rounded-[8px] border border-border-default bg-surface px-3 py-[6px] text-[12px] font-medium leading-none text-text-primary"
            onClick={handleAdd}
          >
            <Plus size={14} strokeWidth={1.75} />
            {addLabel}
          </button>
        </div>
      )}
    </div>
  );
}
