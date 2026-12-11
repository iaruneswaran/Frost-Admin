import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { AgentSkill } from '../types';

interface AgentSkillsSectionProps {
  skills: AgentSkill[];
  onChange: (skills: AgentSkill[]) => void;
}

const INPUT =
  'w-full h-[32px] py-0 px-[2px] border-0 border-b-[1.5px] border-b-[var(--border-default)] rounded-none bg-transparent text-[14px] text-[var(--text-primary)] outline-none transition-[border-color] duration-150 focus:border-b-[#0b66e4] placeholder:text-[oklch(68%_0.025_258)]';

const newSkill = (): AgentSkill => ({
  id: `skill-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
  title: '',
  description: '',
});

/** Collapsible "AI skills": repeatable Title + Description field pairs. */
export function AgentSkillsSection({ skills, onChange }: AgentSkillsSectionProps) {
  // Always show at least one pair to type into.
  const [placeholderSkill] = useState(newSkill);
  const rows = skills.length > 0 ? skills : [placeholderSkill];
  const filledCount = skills.filter((skill) => skill.title.trim()).length;

  const updateSkill = (id: string, patch: Partial<AgentSkill>) => {
    onChange(
      rows.map((skill) => (skill.id === id ? { ...skill, ...patch } : skill)),
    );
  };

  const removeSkill = (id: string) => {
    onChange(rows.filter((skill) => skill.id !== id));
  };

  const addSkill = () => {
    onChange([...rows, newSkill()]);
  };

  return (
    <section className="flex flex-col gap-[14px]" aria-label="AI skills">
      <div className="flex items-center gap-[10px]">
        <span className="text-[14px] font-medium text-[var(--text-primary)]">
          AI skills
        </span>
        {filledCount > 0 && (
          <span className="text-[12px] text-[var(--text-muted)] tabular-nums">
            ({filledCount})
          </span>
        )}
      </div>

      <div className="flex flex-col gap-[18px]">
          {rows.map((skill, index) => (
            <div
              key={skill.id}
              className={`grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)_32px] gap-x-[20px] gap-y-[14px] items-end max-[1280px]:grid-cols-[minmax(0,1fr)_32px] ${
                index > 0 ? 'pt-[18px] border-t border-dashed border-[var(--border-subtle)]' : ''
              }`}
            >
              <div className="flex flex-col gap-[6px] min-w-0">
                <label
                  className="text-[13px] font-medium text-[var(--text-primary)]"
                  htmlFor={`skill-title-${skill.id}`}
                >
                  Title
                </label>
                <input
                  id={`skill-title-${skill.id}`}
                  className={INPUT}
                  value={skill.title}
                  onChange={(e) => updateSkill(skill.id, { title: e.target.value })}
                  placeholder={index === 0 ? 'e.g. Market sizing' : 'Skill title'}
                />
              </div>
              <div className="flex flex-col gap-[6px] min-w-0 max-[1280px]:col-span-2 max-[1280px]:row-start-2">
                <label
                  className="text-[13px] font-medium text-[var(--text-primary)]"
                  htmlFor={`skill-description-${skill.id}`}
                >
                  Description
                </label>
                <input
                  id={`skill-description-${skill.id}`}
                  className={INPUT}
                  value={skill.description}
                  onChange={(e) =>
                    updateSkill(skill.id, { description: e.target.value })
                  }
                  placeholder="What the skill does and when to use it"
                />
              </div>
              <button
                type="button"
                className="inline-flex items-center justify-center w-[32px] h-[32px] rounded-[var(--radius-sm)] border-0 bg-transparent text-[var(--text-muted)] cursor-pointer transition-colors hover:bg-[var(--bg-subtle)] hover:text-[#b91c1c] disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-[var(--text-muted)] max-[1280px]:row-start-1 max-[1280px]:col-start-2"
                onClick={() => removeSkill(skill.id)}
                disabled={skills.length === 0}
                aria-label={`Remove skill ${skill.title || index + 1}`}
                title="Remove skill"
              >
                <Trash2 size={14} strokeWidth={1.8} />
              </button>
            </div>
          ))}

          <button
            type="button"
            className="self-start inline-flex items-center gap-[6px] h-[32px] px-[2px] border-0 bg-transparent text-[13px] font-medium text-[#0b66e4] cursor-pointer hover:text-[var(--navy)]"
            onClick={addSkill}
          >
            <Plus size={15} strokeWidth={2.2} />
            Add skill
          </button>
        </div>
    </section>
  );
}
