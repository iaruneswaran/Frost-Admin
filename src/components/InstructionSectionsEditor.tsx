import { useEffect, useRef, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { InstructionSection } from '../types';

/** Ready-made instruction fields offered in the "Add instruction field" menu. */
const PRESETS: Array<{ title: string; placeholder: string }> = [
  {
    title: 'Goal',
    placeholder:
      'Deliver structured market sizing, regulatory readiness checklists, and partner entry options.',
  },
  {
    title: 'Tone and style',
    placeholder:
      'Professional and direct. Use plain language, short paragraphs, and avoid jargon.',
  },
  {
    title: 'Output format',
    placeholder:
      'Start with a 2-line summary, then numbered sections with headings. End with next steps.',
  },
  {
    title: 'Examples',
    placeholder:
      'User: Is Vietnam ready for our product?\nAgent: Summary of demand, key blockers, and a go / no-go call.',
  },
  {
    title: 'Escalation rules',
    placeholder:
      'Hand off to a human coach when the request involves legal advice or budgets above $1M.',
  },
];

const placeholderFor = (title: string) =>
  PRESETS.find((p) => p.title.toLowerCase() === title.trim().toLowerCase())
    ?.placeholder ?? 'Write the instructions for this field';

function AutoGrowTextarea({
  id,
  value,
  onChange,
  placeholder,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  const ref = useRef<HTMLTextAreaElement | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [value]);
  return (
    <textarea
      ref={ref}
      id={id}
      rows={1}
      className="w-full min-h-[32px] resize-none overflow-hidden py-[5px] px-[2px] border-0 border-b-[1.5px] border-b-[var(--border-default)] rounded-none bg-transparent text-[var(--text-primary)] text-[15px] leading-[1.55] outline-none transition-[border-color] duration-150 focus:border-b-[#0b66e4] placeholder:text-[oklch(68%_0.025_258)] placeholder:font-normal"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
    />
  );
}

interface InstructionSectionsEditorProps {
  sections: InstructionSection[];
  onChange: (sections: InstructionSection[]) => void;
}

/** Extra instruction fields the user adds on top of Role / Agent instructions / Limitations. */
export function InstructionSectionsEditor({
  sections,
  onChange,
}: InstructionSectionsEditorProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const pendingFocusRef = useRef<string | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const close = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [menuOpen]);

  // Focus the newly added field: its content for a preset, its title for a custom one.
  useEffect(() => {
    const focusId = pendingFocusRef.current;
    if (!focusId) return;
    pendingFocusRef.current = null;
    const section = sections.find((s) => s.id === focusId);
    const target = document.getElementById(
      section?.title ? `section-content-${focusId}` : `section-title-${focusId}`,
    );
    target?.focus();
    target?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [sections]);

  const usedTitles = new Set(sections.map((s) => s.title.trim().toLowerCase()));
  const availablePresets = PRESETS.filter(
    (preset) => !usedTitles.has(preset.title.toLowerCase()),
  );

  const addSection = (title: string) => {
    const id = `section-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
    onChange([...sections, { id, title, content: '' }]);
    setMenuOpen(false);
    pendingFocusRef.current = id;
  };

  const update = (id: string, patch: Partial<InstructionSection>) =>
    onChange(sections.map((s) => (s.id === id ? { ...s, ...patch } : s)));

  return (
    <div className="flex flex-col gap-[24px]">
      {sections.map((section) => (
        <div key={section.id} className="flex flex-col gap-[6px]">
          <div className="flex items-center gap-[8px]">
            <input
              id={`section-title-${section.id}`}
              className="flex-1 min-w-0 h-[22px] p-0 border-0 bg-transparent text-[13px] font-medium text-[var(--text-primary)] outline-none placeholder:text-[oklch(68%_0.025_258)] placeholder:font-normal"
              value={section.title}
              onChange={(e) => update(section.id, { title: e.target.value })}
              placeholder="Field name, e.g. Pricing rules"
              aria-label="Instruction field name"
            />
            <button
              type="button"
              className="inline-flex items-center justify-center w-[26px] h-[26px] rounded-[6px] border-0 bg-transparent text-[var(--text-muted)] cursor-pointer transition-colors hover:bg-[var(--bg-subtle)] hover:text-[#b91c1c]"
              onClick={() => onChange(sections.filter((s) => s.id !== section.id))}
              aria-label={`Remove ${section.title || 'instruction field'}`}
              title="Remove field"
            >
              <Trash2 size={14} strokeWidth={1.8} />
            </button>
          </div>
          <AutoGrowTextarea
            id={`section-content-${section.id}`}
            value={section.content}
            onChange={(content) => update(section.id, { content })}
            placeholder={placeholderFor(section.title)}
          />
        </div>
      ))}

      <div className="relative self-start" ref={menuRef}>
        <button
          type="button"
          className="inline-flex items-center gap-[6px] h-[32px] px-[2px] border-0 bg-transparent text-[13px] font-medium text-[#0b66e4] cursor-pointer hover:text-[var(--navy)]"
          onClick={() => setMenuOpen((v) => !v)}
          aria-expanded={menuOpen}
          aria-haspopup="menu"
        >
          <Plus size={15} strokeWidth={2.2} />
          Add instruction field
        </button>
        {menuOpen && (
          <div
            role="menu"
            className="absolute left-0 top-[36px] z-[30] w-[260px] py-[4px] rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-[var(--shadow-popover)]"
          >
            {availablePresets.map((preset) => (
              <button
                key={preset.title}
                type="button"
                role="menuitem"
                className="w-full flex flex-col items-start gap-[1px] py-[7px] px-[12px] border-0 bg-transparent text-left cursor-pointer hover:bg-[var(--bg-subtle)]"
                onClick={() => addSection(preset.title)}
              >
                <span className="text-[13px] font-medium text-[var(--text-primary)]">
                  {preset.title}
                </span>
                <span className="text-[11.5px] text-[var(--text-muted)] line-clamp-1">
                  {preset.placeholder}
                </span>
              </button>
            ))}
            {availablePresets.length > 0 && (
              <div className="my-[4px] border-t border-[var(--border-subtle)]" />
            )}
            <button
              type="button"
              role="menuitem"
              className="w-full flex items-center gap-[8px] h-[34px] px-[12px] border-0 bg-transparent text-left text-[13px] font-medium text-[#0b66e4] cursor-pointer hover:bg-[var(--bg-subtle)]"
              onClick={() => addSection('')}
            >
              <Plus size={14} strokeWidth={2.2} />
              Custom field
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
