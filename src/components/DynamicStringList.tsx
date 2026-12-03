import { Plus, Trash2 } from 'lucide-react';

interface DynamicStringListProps {
  label: string;
  items: string[];
  onChange: (nextItems: string[]) => void;
  placeholder: string;
  addLabel: string;
  hint?: string;
}

export function DynamicStringList({
  label,
  items,
  onChange,
  placeholder,
  addLabel,
  hint,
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
        {items.map((item, index) => (
          <div key={index} className="dynamic-list-row">
            <input
              type="text"
              className="form-input"
              value={item}
              onChange={(e) => handleItemChange(index, e.target.value)}
              placeholder={placeholder}
            />
            <button
              type="button"
              className="icon-btn"
              onClick={() => handleRemove(index)}
              aria-label={`Remove ${label} item`}
              title="Remove item"
            >
              <Trash2 size={14} strokeWidth={1.75} />
            </button>
          </div>
        ))}
      </div>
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
    </div>
  );
}
