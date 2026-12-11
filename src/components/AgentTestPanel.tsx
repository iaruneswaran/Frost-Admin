import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { RotateCcw, Send } from 'lucide-react';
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

interface AgentTestPanelProps {
  draft: AgentDraft;
  avatarVariant: number;
  avatarUrl?: string;
}

export function AgentTestPanel({
  draft,
  avatarVariant,
  avatarUrl,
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

  const agentLabel = (
    <div className="flex items-center gap-[8px]">
      <AgentAvatar
        name={draft.name}
        variant={avatarVariant}
        avatarUrl={avatarUrl}
        size={22}
      />
      <span className="text-[12.5px] font-semibold text-[var(--text-primary)]">
        {displayName}
      </span>
    </div>
  );

  return (
    <aside
      className="bg-[var(--bg-surface)] rounded-[var(--radius-lg)] shadow-[var(--shadow-card)] flex flex-col h-full min-h-0 overflow-hidden max-[900px]:h-[720px]"
      aria-label="Agent test chat"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-[12px] h-[52px] px-[18px] border-b border-[var(--border-subtle)] shrink-0">
        <span className="text-[15px] font-semibold text-[var(--text-primary)] truncate">
          {displayName}
        </span>
        <div className="flex items-center gap-[14px] shrink-0">
          <span
            className="inline-flex items-center gap-[6px] py-[2px] px-[9px] rounded-[6px] border border-[var(--border-default)] bg-[var(--bg-surface)] text-[11.5px] font-medium leading-[1.45] text-[var(--text-primary)]"
            title="The last answer re-runs after every change"
          >
            <span className="w-[6px] h-[6px] rounded-full bg-[#16a34a] shrink-0" />
            Live
          </span>
          <button
            type="button"
            className="inline-flex items-center justify-center w-[28px] h-[28px] rounded-[6px] border-0 bg-transparent text-[var(--text-muted)] cursor-pointer hover:text-[var(--text-primary)] disabled:opacity-40 disabled:cursor-not-allowed"
            onClick={resetChat}
            disabled={messages.length === 0}
            aria-label="New chat"
            title="New chat"
          >
            <RotateCcw size={15} strokeWidth={1.8} />
          </button>
        </div>
      </div>

      {/* Conversation */}
      <div
        ref={scrollRef}
        className="flex-1 min-h-0 overflow-y-auto py-[18px] px-[18px] flex flex-col gap-[20px]"
      >
        <div className="flex flex-col gap-[6px]">
          {agentLabel}
          <p className="m-0 pl-[30px] text-[13.5px] leading-[1.6] text-[var(--text-primary)]">
            Hello! I'm {displayName}. What can I assist you with today?
          </p>
        </div>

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
            {agentLabel}
            <span className="pl-[30px] text-[13px] text-[var(--text-muted)]">
              Typing…
            </span>
          </div>
        )}

      </div>

      {/* Composer */}
      <form
        className="shrink-0 flex items-end gap-[8px] p-[14px] border-t border-[var(--border-subtle)]"
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <textarea
          ref={inputRef}
          rows={1}
          className="flex-1 min-w-0 max-h-[120px] resize-none rounded-[8px] border border-[var(--border-default)] bg-[var(--bg-surface)] py-[8px] px-[12px] text-[13.5px] leading-[1.5] text-[var(--text-primary)] outline-none placeholder:text-[oklch(68%_0.025_258)]"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleInputKeyDown}
          placeholder="Type a message"
          aria-label="Test message"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center w-[38px] h-[38px] shrink-0 rounded-[8px] border-0 bg-[var(--navy)] text-[var(--navy-foreground)] cursor-pointer disabled:bg-[var(--bg-subtle)] disabled:text-[var(--text-muted)] disabled:cursor-not-allowed"
          disabled={!input.trim() || isReplying}
          aria-label="Send"
          title="Send"
        >
          <Send size={15} strokeWidth={1.9} />
        </button>
      </form>
    </aside>
  );
}
