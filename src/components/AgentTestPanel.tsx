import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { AudioLines, RotateCcw, Send } from 'lucide-react';
import type { AgentDraft } from '../utils/agentDraft';
import { AgentAvatar } from './AgentAvatar';

interface TestMessage {
  id: string;
  sender: 'user' | 'agent';
  text: string;
  trace?: string[];
  /** Re-generated automatically after the configuration changed. */
  updated?: boolean;
}

/** Lines from the instructions that read like steps (numbered, bulleted, or plain sentences). */
function instructionSteps(instructions: string): string[] {
  const lines = instructions
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line && !line.endsWith(':'));
  const listed = lines.filter((line) => /^(\d+[.)]|[-*•])\s+/.test(line));
  const source = listed.length > 0 ? listed : lines;
  return source
    .map((line) => line.replace(/^(\d+[.)]|[-*•])\s+/, '').replace(/\.$/, ''))
    .slice(0, 3);
}

/**
 * Simulated reply that reflects the current draft, so each edit to the
 * role, instructions, limitations, knowledge, or tools shows up in the answer.
 */
function generateReply(
  draft: AgentDraft,
  prompt: string,
): Pick<TestMessage, 'text' | 'trace'> {
  const role = draft.role.trim();
  const instructions = draft.agentInstructions.trim();
  const limitations = draft.limitations.toLowerCase();
  const behaviour = `${instructions}\n${draft.limitations}`.toLowerCase();
  const wordCount = prompt.trim().split(/\s+/).length;

  const hasExtraSections = draft.extraSections.some((s) => s.content.trim());
  if (!role && !instructions && !hasExtraSections) {
    return {
      text: `Sure, I can help with “${prompt}”.\n\nI don't have a role or instructions yet, so this is a generic answer. Add them on the left and I'll reply the way your agent should.`,
      trace: [],
    };
  }

  const skills = draft.skills.filter((skill) => skill.title.trim());
  if (skills.length > 0 && /what can you (help|do)|your skills|capabilit/i.test(prompt)) {
    return {
      text: [
        "Here's what I can help with:",
        ...skills.map(
          (skill) =>
            `• ${skill.title}${skill.description ? ` — ${skill.description}` : ''}`,
        ),
        '\nWhich one would you like to start with?',
      ].join('\n'),
      trace: [`${skills.length} skill${skills.length === 1 ? '' : 's'}`],
    };
  }

  if (wordCount <= 3 && /clarif/.test(limitations)) {
    return {
      text: `Before I start, could you tell me a bit more?\n• What outcome you want from “${prompt}”\n• The market, team, or time frame it applies to\n• Any constraints I should respect`,
      trace: ['Limitations: clarify intent'],
    };
  }

  const trace: string[] = [];
  const lines: string[] = [];

  // Pick the skill whose title or description shares the most words with the prompt.
  const promptWords = new Set(
    prompt.toLowerCase().match(/[a-z]{4,}/g) ?? [],
  );
  const matchedSkill = skills
    .map((skill) => ({
      skill,
      score: (
        `${skill.title} ${skill.description}`.toLowerCase().match(/[a-z]{4,}/g) ?? []
      ).filter((word) => promptWords.has(word)).length,
    }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)[0]?.skill;

  if (role) {
    trace.push('Role');
    const persona = role
      .split('\n')[0]
      .replace(/^(act as|you are)\s+/i, '')
      .replace(/\.$/, '');
    lines.push(`As ${persona}, here's how I'd approach “${prompt}”:`);
  } else {
    lines.push(`Here's how I'd approach “${prompt}”:`);
  }

  if (matchedSkill) {
    trace.push(`Skill: ${matchedSkill.title}`);
    lines.push(`Using my “${matchedSkill.title}” skill.`);
  }

  const steps = instructionSteps(instructions);
  if (steps.length > 0) {
    trace.push('Instructions');
    steps.forEach((step, index) => lines.push(`${index + 1}. ${step}`));
  }

  if (draft.knowledgeSources.length > 0) {
    const names = draft.knowledgeSources.map((src) => src.name);
    trace.push(
      `${names.length} knowledge source${names.length === 1 ? '' : 's'}`,
    );
    lines.push(
      `\nSources I'd draw on: ${names.slice(0, 3).join(', ')}${names.length > 3 ? ` +${names.length - 3} more` : ''}`,
    );
  }

  if (draft.enabledTools.length > 0) {
    const names = draft.enabledTools.map((tool) => tool.name);
    trace.push(...names);
    lines.push(`Tools I'd call: ${names.join(', ')}`);
  }

  if (draft.limitations.trim()) trace.push('Limitations');

  // Extra instruction fields: each one shows up in the trace; a Goal is restated.
  for (const section of draft.extraSections) {
    const content = section.content.trim();
    if (!content) continue;
    const title = section.title.trim() || 'Custom field';
    trace.push(title);
    if (/^goal/i.test(title)) {
      lines.splice(1, 0, `Goal: ${content.split('\n')[0]}`);
    }
  }
  if (/never invent|unsure|not sure/.test(behaviour)) {
    lines.push("I'll flag any figure I can't verify.");
  }
  if (/suggest/.test(behaviour)) {
    lines.push('\nWould you like me to continue with the next step?');
  }

  return { text: lines.join('\n'), trace };
}

function BotBubbleAvatar({ size = 22 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <defs>
        <linearGradient id="botBubbleGrad" x1="4" y1="3" x2="28" y2="29" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#0b66e4" />
        </linearGradient>
      </defs>
      <path
        d="M16 3C8.82 3 3 8.15 3 14.5c0 3.74 2.02 7.06 5.15 9.15l-1.4 4.35a.6.6 0 0 0 .82.73l4.98-2.28c1.1.23 2.26.35 3.45.35 7.18 0 13-5.15 13-11.5S23.18 3 16 3Z"
        fill="url(#botBubbleGrad)"
      />
      <rect x="11" y="10.5" width="3.2" height="7.5" rx="1.6" fill="#ffffff" />
      <rect x="17.8" y="10.5" width="3.2" height="7.5" rx="1.6" fill="#ffffff" />
    </svg>
  );
}

interface AgentTestPanelProps {
  draft: AgentDraft;
  avatarVariant: number;
  avatarUrl?: string;
  onFillMissingInstructions?: (
    patch: Partial<Pick<AgentDraft, 'role' | 'agentInstructions' | 'limitations'>>,
  ) => void;
}

export function AgentTestPanel({
  draft,
  avatarVariant,
  avatarUrl,
  onFillMissingInstructions,
}: AgentTestPanelProps) {
  const [messages, setMessages] = useState<TestMessage[]>([]);
  const [input, setInput] = useState('');
  const [isReplying, setIsReplying] = useState(false);

  const draftRef = useRef(draft);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  // Grow the message box with its text, up to its max height.
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight + 2}px`;
  }, [input]);
  const replyTimer = useRef<number | null>(null);

  const displayName = draft.name.trim() || 'Your agent';
  const missingFields = useMemo(() => {
    const missing: string[] = [];
    if (!draft.role.trim()) missing.push('Role');
    if (!draft.agentInstructions.trim()) missing.push('Agent instructions');
    if (!draft.limitations.trim()) missing.push('Limitations');
    return missing;
  }, [draft.role, draft.agentInstructions, draft.limitations]);

  const handleCompleteMissing = () => {
    if (!onFillMissingInstructions) return;
    const topic = draft.description.trim() || `${displayName} tasks`;
    const patch: Partial<Pick<AgentDraft, 'role' | 'agentInstructions' | 'limitations'>> = {};
    if (!draft.role.trim()) {
      patch.role = `Senior ${displayName} focused on ${topic}.`;
    }
    if (!draft.agentInstructions.trim()) {
      patch.agentInstructions = `Goal:\nDeliver clear, structured, and actionable outputs for ${topic}.\n\nResponsibilities:\n- Clarify scope and missing details before starting\n- Use attached knowledge and verified data\n- Present a concise executive summary followed by supporting details`;
    }
    if (!draft.limitations.trim()) {
      patch.limitations = `- Cite sources and highlight key assumptions\n- Do not fabricate data or unverified claims\n- Ask for clarification when requirements are ambiguous`;
    }
    onFillMissingInstructions(patch);
  };
  const draftKey = useMemo(() => JSON.stringify(draft), [draft]);
  /** The configuration the latest answer was generated from. */
  const [answeredKey, setAnsweredKey] = useState(draftKey);

  useEffect(() => {
    draftRef.current = draft;
  }, [draft]);
  const lastUserMessage = [...messages]
    .reverse()
    .find((msg) => msg.sender === 'user');
  const answerIsStale =
    !!lastUserMessage && !isReplying && answeredKey !== draftKey;
  const isRerunning = answerIsStale;

  useEffect(
    () => () => {
      if (replyTimer.current !== null) window.clearTimeout(replyTimer.current);
    },
    [],
  );

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: 'smooth',
    });
  }, [messages, isReplying]);

  /** Replace the reply to the latest user message with one built from the current draft. */
  const rerunLast = () => {
    setMessages((prev) => {
      const lastUserIndex = prev.map((m) => m.sender).lastIndexOf('user');
      if (lastUserIndex === -1) return prev;
      const reply: TestMessage = {
        id: `test-a-${Date.now()}`,
        sender: 'agent',
        ...generateReply(draftRef.current, prev[lastUserIndex].text),
        updated: true,
      };
      return [...prev.slice(0, lastUserIndex + 1), reply];
    });
    setAnsweredKey(JSON.stringify(draftRef.current));
  };

  // Live re-run: shortly after the configuration changes, refresh the last answer.
  useEffect(() => {
    if (!isRerunning) return;
    const timer = window.setTimeout(rerunLast, 750);
    return () => window.clearTimeout(timer);
    // rerunLast reads the latest draft through draftRef.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRerunning, draftKey]);

  const send = (override?: string) => {
    const content = (override ?? input).trim();
    if (!content || isReplying) return;
    setMessages((prev) => [
      ...prev,
      { id: `test-u-${Date.now()}`, sender: 'user', text: content },
    ]);
    if (!override) setInput('');
    setIsReplying(true);
    replyTimer.current = window.setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: `test-a-${Date.now()}`,
          sender: 'agent',
          ...generateReply(draftRef.current, content),
        },
      ]);
      setAnsweredKey(JSON.stringify(draftRef.current));
      setIsReplying(false);
    }, 650);
  };

  const handleInputKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      send();
    }
  };

  const resetChat = () => {
    if (replyTimer.current !== null) window.clearTimeout(replyTimer.current);
    setMessages([]);
    setIsReplying(false);
    setAnsweredKey(draftKey);
  };

  const botName = 'Atlas Assistant';
  const agentLabel = (
    <div className="flex items-center gap-[8px]">
      <BotBubbleAvatar size={22} />
      <span className="text-[12.5px] font-semibold text-[var(--text-primary)]">
        {botName}
      </span>
    </div>
  );

  return (
    <aside
      className="bg-[var(--bg-surface)] rounded-[var(--radius-lg)] shadow-[var(--shadow-card)] flex flex-col h-full min-h-0 overflow-hidden max-[900px]:h-[720px]"
      aria-label="Agent test chat"
    >
      {/* Header */}
      <div className="flex items-center gap-[10px] h-[52px] px-[18px] border-b border-[var(--border-subtle)] shrink-0">
        <BotBubbleAvatar size={24} />
        <span className="text-[15px] font-semibold text-[var(--text-primary)] truncate">
          {botName}
        </span>
      </div>

      {/* Conversation */}
      <div
        ref={scrollRef}
        className="flex-1 min-h-0 overflow-y-auto py-[18px] px-[18px] flex flex-col gap-[20px]"
      >
        <div className="flex flex-col gap-[6px]">
          <p className="m-0 text-[13.5px] leading-[1.6] text-[var(--text-primary)]">
            Hello! I'm {botName}.
            <br />
            What can I assist you with today?
          </p>
        </div>

        {missingFields.length > 0 && (
          <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-sidebar)] p-[12px] flex flex-col gap-[8px]">
            <div className="text-[12.5px] font-semibold text-[var(--text-primary)]">
              Missing instructions: {missingFields.join(', ')}
            </div>
            <p className="m-0 text-[12px] leading-[1.5] text-[var(--text-muted)]">
              Complete these fields so {displayName} can respond accurately.
            </p>
            {onFillMissingInstructions && (
              <div>
                <button
                  type="button"
                  onClick={handleCompleteMissing}
                  className="inline-flex items-center gap-[6px] h-[28px] px-[10px] rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] text-[12px] font-medium text-[var(--text-primary)] cursor-pointer hover:bg-[var(--bg-subtle)]"
                >
                  Complete missing fields
                </button>
              </div>
            )}
          </div>
        )}

        {messages.map((msg, index) => {
          const isLastAgent =
            msg.sender === 'agent' && index === messages.length - 1;
          if (msg.sender === 'user') {
            return (
              <div
                key={msg.id}
                className="self-end max-w-[85%] py-[8px] px-[12px] rounded-[10px] bg-[var(--bg-subtle)] text-[13.5px] leading-[1.55] text-[var(--text-primary)] whitespace-pre-line"
              >
                {msg.text}
              </div>
            );
          }
          const meta = [
            ...(msg.updated ? ['Updated after edit'] : []),
            ...(msg.trace?.length ? [`Used: ${msg.trace.join(', ')}`] : []),
          ];
          return (
            <div key={msg.id} className="flex flex-col gap-[6px]">
              {agentLabel}
              <div className="pl-[30px] flex flex-col gap-[6px]">
                <p className="m-0 text-[13.5px] leading-[1.6] text-[var(--text-primary)] whitespace-pre-line">
                  {isLastAgent && isRerunning ? (
                    <span className="text-[var(--text-muted)]">Updating with your changes…</span>
                  ) : (
                    msg.text
                  )}
                </p>
                {meta.length > 0 && !(isLastAgent && isRerunning) && (
                  <span className="text-[11.5px] leading-[1.45] text-[var(--text-muted)]">
                    {meta.join(' · ')}
                  </span>
                )}
              </div>
            </div>
          );
        })}

        {isReplying && (
          <div className="flex flex-col gap-[6px]">
            <span className="text-[13px] text-[var(--text-muted)]">
              Typing…
            </span>
          </div>
        )}

      </div>

      {/* Composer */}
      <form
        className="shrink-0 p-[14px] border-t border-[var(--border-subtle)]"
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <div className="rounded-[18px] p-[1px] bg-gradient-to-br from-[#031b4e] to-[#0b66e4] shadow-[0_6px_24px_rgba(15,23,42,0.06)] transition-shadow duration-200 focus-within:shadow-[0_8px_28px_rgba(11,102,228,0.12)]">
          <div className="rounded-[17px] bg-white px-[14px] pt-[10px] pb-[8px] flex flex-col gap-[8px]">
            <textarea
              ref={inputRef}
              rows={1}
              className="w-full min-w-0 max-h-[120px] resize-none border-0 bg-transparent py-[2px] px-0 text-[14px] leading-[1.5] text-[#0f172a] outline-none placeholder:text-[#94a3b8]"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleInputKeyDown}
              placeholder="Type a message"
              aria-label="Test message"
            />
            <div className="flex items-center justify-end gap-[6px]">
              <button
                type="button"
                aria-label="Voice mode"
                title="Voice mode"
                className="inline-flex items-center justify-center h-[32px] w-[32px] rounded-full border border-[#e2e8f0] bg-white text-[#0b66e4] cursor-pointer hover:bg-[#f8fafc] shrink-0"
              >
                <AudioLines size={18} />
              </button>
              <button
                type="submit"
                className="inline-flex items-center justify-center h-[32px] w-[32px] shrink-0 rounded-full border-0 bg-[#0b66e4] text-white cursor-pointer hover:bg-[#0953ba] disabled:opacity-45 disabled:cursor-not-allowed"
                disabled={!input.trim() || isReplying}
                aria-label="Send"
                title="Send"
              >
                <Send size={14} />
              </button>
            </div>
          </div>
        </div>
      </form>
    </aside>
  );
}
