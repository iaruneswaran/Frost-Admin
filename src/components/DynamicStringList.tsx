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
    <div className="form-field">
      <label className="form-label">{label}</label>
      {hint && <span className="form-hint">{hint}</span>}
      <div className="dynamic-list">
        {disabled && items.length === 0 ? (
          <span className="form-hint">None added.</span>
        ) : (
          items.map((item, index) => (
            <div key={index} className="dynamic-list-row">
              <input
                type="text"
                className="form-input"
                maxLength={maxLength}
                value={item}
                disabled={disabled}
                onChange={(e) => handleItemChange(index, e.target.value)}
                placeholder={placeholders?.[index] ?? placeholder}
              />
              {!disabled && (
                <button
                  type="button"
                  className="icon-btn"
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
        <span className="form-hint">
          Maximum {maxLength} characters per item
        </span>
      )}
      {!disabled && (
        <div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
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
