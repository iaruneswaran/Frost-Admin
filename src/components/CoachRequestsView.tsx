import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import {
  Bookmark,
  Building2,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  Mail,
  Mic,
  Pencil,
  Plus,
  Send,
  Sparkles,
} from 'lucide-react';
import type {
  CoachRequestMessage,
  Organization,
  PurchasedKnowledgePack,
} from '../types';
import { PdfFileIcon } from './PdfFileIcon';
import { SearchInput } from './SearchInput';

interface CoachRequestsViewProps {
  messages: CoachRequestMessage[];
  organizations?: Organization[];
  coachName?: string;
  selectedMessageId?: string | null;
  onSelectMessageId?: (id: string | null) => void;
  customTitles?: Record<string, string>;
  onRenameProject?: (projectId: string, title: string) => void;
  isDetailsOpen?: boolean;
  onDetailsOpenChange?: (open: boolean) => void;
  focusComposerSignal?: number;
  chatSessionVersion?: number;
}

const DEFAULT_KNOWLEDGE_PACKS: PurchasedKnowledgePack[] = [
  {
    id: 'pack-sa-ev-full',
    title: 'South Asia EV Market Outlook 2030: full report',
    description:
      'Sets out demand by country and vehicle segment, so you can choose where to start.',
    pages: 91,
  },
  {
    id: 'pack-market-data',
    title: 'Market data and forecasts',
    description:
      "Market sizes, forecasts and growth rates behind the report's charts, as tables.",
    pages: 20,
  },
  {
    id: 'pack-company-profiles',
    title: 'Company profiles',
    description:
      'Short profiles of the companies the report covers: size, focus and recent moves.',
    pages: 38,
  },
  {
    id: 'pack-analyst-notes',
    title: 'Analyst briefing notes',
    description:
      "The lead analyst's notes on the main findings and what they mean for you.",
    pages: 10,
  },
  {
    id: 'pack-exec-summary',
    title: 'Executive summary',
    description:
      'The key charts and takeaways on a few pages, ready to share.',
    pages: 7,
  },
];

interface CopilotBullet {
  label: string;
  text: string;
}

type ConversationEntry =
  | {
      id: string;
      senderType: 'user' | 'coach';
      senderName: string;
      timestamp: string;
      content: string;
    }
  | {
      id: string;
      senderType: 'copilot';
      senderName: 'Atlas Project Copilot';
      timestamp: string;
      query: string;
      bullets: CopilotBullet[];
      followUps: string[];
    };

function getInitials(name: string): string {
  const cleaned = name.replace(/^(Dr|Mr|Ms|Mrs)\.\s+/i, '').trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatCurrentTime(): string {
  return new Date().toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  });
}

function buildCopilotReply(
  query: string,
  request: CoachRequestMessage,
  timestamp: string,
): Extract<ConversationEntry, { senderType: 'copilot' }> {
  const lower = query.toLowerCase();

  const bullets: CopilotBullet[] = lower.includes('risk')
    ? [
        {
          label: 'Primary Risk',
          text: `Regulatory and capital timing exposure across ${request.organization}'s target rollout.`,
        },
        {
          label: 'Key Metric',
          text: 'Phased partnerships reduce year-one capex exposure by up to 35%.',
        },
        {
          label: 'Next step',
          text: 'I can turn this into a risk register or bring in an agent for mitigation scenarios.',
        },
      ]
    : lower.includes('executive summary')
      ? [
          {
            label: 'Strategic Focus',
            text: `${request.projectSummary}`,
          },
          {
            label: 'Key Metric',
            text: 'Early adopters capturing 28% higher customer lifetime value.',
          },
          {
            label: 'Next step',
            text: 'I can export this brief or bring in an agent to refine the SWOT matrix.',
          },
        ]
      : [
          {
            label: 'Market Sentiment',
            text: 'Positive trajectory with rising OEM capital allocation.',
          },
          {
            label: 'Key Metric',
            text: 'Early adopters capturing 28% higher customer lifetime value.',
          },
          {
            label: 'Next step',
            text: 'I can turn this into a report or bring in an agent for the detail.',
          },
        ];

  const allFollowUps = [
    'Draft an executive summary',
    'Benchmark the top five competitors',
    'What are the key market risks?',
    'Outline a phased 90-day action plan',
  ];

  const followUps = allFollowUps
    .filter((item) => item.toLowerCase() !== lower)
    .slice(0, 3);

  return {
    id: `copilot-turn-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    senderType: 'copilot',
    senderName: 'Atlas Project Copilot',
    timestamp,
    query,
    bullets,
    followUps,
  };
}

export function CoachRequestsView({
  messages,
  organizations = [],
  coachName = 'Growth Coach',
  selectedMessageId: controlledSelectedId,
  onSelectMessageId,
  customTitles: controlledCustomTitles,
  onRenameProject,
  isDetailsOpen: controlledDetailsOpen,
  onDetailsOpenChange,
  focusComposerSignal = 0,
  chatSessionVersion = 0,
}: CoachRequestsViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [localSelectedId, setLocalSelectedId] = useState<string | null>(null);
  const selectedMessageId =
    controlledSelectedId !== undefined ? controlledSelectedId : localSelectedId;
  const setSelectedMessageId = (id: string | null) => {
    setLocalSelectedId(id);
    onSelectMessageId?.(id);
  };
  const [draftMessage, setDraftMessage] = useState('');
  const [promptsOpen, setPromptsOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState('');
  const [localDetailsOpen, setLocalDetailsOpen] = useState(false);
  const isDetailsOpen = controlledDetailsOpen ?? localDetailsOpen;
  const setIsDetailsOpen = (open: boolean) => {
    setLocalDetailsOpen(open);
    onDetailsOpenChange?.(open);
  };
  const [localCustomTitles, setLocalCustomTitles] = useState<
    Record<string, string>
  >({});
  const customTitles = controlledCustomTitles ?? localCustomTitles;
  const [savedTurnIds, setSavedTurnIds] = useState<Record<string, boolean>>({});
  const [extraTurnsByRequest, setExtraTurnsByRequest] = useState<
    Record<string, ConversationEntry[]>
  >({});

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const plusMenuRef = useRef<HTMLDivElement | null>(null);
  const composerInputRef = useRef<HTMLTextAreaElement | null>(null);

  const selectedMessage = selectedMessageId
    ? (messages.find((item) => item.id === selectedMessageId) ?? null)
    : null;

  useEffect(() => {
    if (!promptsOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        plusMenuRef.current &&
        !plusMenuRef.current.contains(event.target as Node)
      ) {
        setPromptsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [promptsOpen]);

  const activeTurnKey = selectedMessage
    ? `${selectedMessage.id}:${chatSessionVersion}`
    : null;

  const activeConversation: ConversationEntry[] = activeTurnKey
    ? (extraTurnsByRequest[activeTurnKey] ?? [])
    : [];

  useEffect(() => {
    if (selectedMessageId) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [selectedMessageId, activeConversation.length]);

  useEffect(() => {
    if (focusComposerSignal > 0 && selectedMessageId) {
      composerInputRef.current?.focus();
    }
  }, [focusComposerSignal, selectedMessageId]);

  const handleSendMessage = (textOverride?: string) => {
    if (!selectedMessage || !activeTurnKey) return;
    const text = (textOverride ?? draftMessage).trim();
    if (!text) return;

    const time = formatCurrentTime();

    const userTurn: ConversationEntry = {
      id: `coach-turn-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      senderType: 'coach',
      senderName: coachName,
      timestamp: time,
      content: text,
    };

    const copilotTurn = buildCopilotReply(text, selectedMessage, time);

    setExtraTurnsByRequest((prev) => ({
      ...prev,
      [activeTurnKey]: [...(prev[activeTurnKey] ?? []), userTurn, copilotTurn],
    }));

    if (!textOverride) {
      setDraftMessage('');
    }
    setPromptsOpen(false);
  };

  const toggleSaveTurn = (turnId: string) => {
    setSavedTurnIds((prev) => ({ ...prev, [turnId]: !prev[turnId] }));
  };

  const handleComposerSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    handleSendMessage();
  };

  const handleComposerKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSendMessage();
    }
  };

  if (selectedMessage) {
    const displayedTitle =
      customTitles[selectedMessage.id] ?? selectedMessage.projectTitle;

    const suggestedPrompts = [
      `What is driving growth in ${displayedTitle}?`,
      `Who are the five strongest competitors in ${displayedTitle}, and how do they differ?`,
      'Draft an executive summary with strengths, weaknesses, opportunities and threats.',
    ];

    const hasConversation = activeConversation.length > 0;

    const commitTitleEdit = () => {
      const next = titleDraft.trim();
      if (next) {
        setLocalCustomTitles((prev) => ({ ...prev, [selectedMessage.id]: next }));
        onRenameProject?.(selectedMessage.id, next);
      }
      setEditingTitle(false);
    };

    const composerCard = (
      <form
        className={`coach-composer-card ${hasConversation ? '' : 'coach-composer-card--top'}`}
        onSubmit={handleComposerSubmit}
      >
        <div ref={plusMenuRef} className="coach-composer-plus-wrap">
          <button
            type="button"
            className="coach-composer-plus"
            onClick={() => setPromptsOpen((prev) => !prev)}
            aria-label="Insert suggested prompt"
            aria-expanded={promptsOpen}
            title="Suggested prompts"
          >
            <Plus size={16} strokeWidth={2} />
          </button>

          {promptsOpen && (
            <div className="coach-prompt-popover">
              <div className="coach-prompt-popover-title">
                <Sparkles size={13} strokeWidth={1.75} />
                <span>Try one of these</span>
              </div>
              {suggestedPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  className="coach-prompt-option"
                  onClick={() => {
                    setDraftMessage(prompt);
                    setPromptsOpen(false);
                    composerInputRef.current?.focus();
                  }}
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}
        </div>

        <textarea
          ref={composerInputRef}
          rows={1}
          value={draftMessage}
          onChange={(event) => setDraftMessage(event.target.value)}
          onKeyDown={handleComposerKeyDown}
          placeholder={isListening ? 'Listening...' : 'Ask a question'}
          className="coach-composer-input"
          aria-label="Ask a question"
        />

        <div className="coach-composer-actions">
          <button
            type="button"
            className={`coach-composer-mic ${isListening ? 'active' : ''}`}
            onClick={() => {
              setIsListening((prev) => !prev);
              composerInputRef.current?.focus();
            }}
            aria-label="Voice input"
            aria-pressed={isListening}
            title="Voice input"
          >
            <Mic size={17} strokeWidth={1.75} />
          </button>

          <button
            type="submit"
            disabled={!draftMessage.trim()}
            className="coach-composer-send"
            aria-label="Send message"
            title="Send message"
          >
            <Send size={15} strokeWidth={2} />
          </button>
        </div>
      </form>
    );

    return (
      <section className="coach-workspace">
        <div className="coach-chat-pane">
          <header className="coach-chat-header">
            <div className="coach-chat-header-inner">
              <div className="coach-chat-header-main">
                <div className="coach-chat-title-row">
                  <button
                    type="button"
                    className="coach-back-btn"
                    onClick={() => {
                      setSelectedMessageId(null);
                      setDraftMessage('');
                      setPromptsOpen(false);
                      setEditingTitle(false);
                      setIsListening(false);
                      setIsDetailsOpen(false);
                    }}
                    aria-label="Back to Requests"
                    title="Back to Requests"
                  >
                    <ChevronLeft size={20} strokeWidth={1.75} />
                  </button>

                  {editingTitle ? (
                    <input
                      type="text"
                      value={titleDraft}
                      autoFocus
                      onChange={(event) => setTitleDraft(event.target.value)}
                      onBlur={commitTitleEdit}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter') {
                          event.preventDefault();
                          commitTitleEdit();
                        } else if (event.key === 'Escape') {
                          setEditingTitle(false);
                        }
                      }}
                      className="coach-chat-title-input"
                      aria-label="Edit project title"
                    />
                  ) : (
                    <>
                      <h1 className="coach-chat-title">{displayedTitle}</h1>
                      <button
                        type="button"
                        className="coach-title-edit-btn"
                        onClick={() => {
                          setTitleDraft(displayedTitle);
                          setEditingTitle(true);
                        }}
                        aria-label="Rename project"
                        title="Rename project"
                      >
                        <Pencil size={14} strokeWidth={1.75} />
                      </button>
                    </>
                  )}
                </div>
                <p className="coach-chat-subtitle">
                  {selectedMessage.organization} · {selectedMessage.hub}
                </p>
              </div>
            </div>
          </header>

          {hasConversation ? (
            <>
              <div className="coach-chat-scroll">
                <div className="coach-chat-thread">
                  <div className="coach-thread-list">
                    {activeConversation.map((turn) => {
                      if (turn.senderType === 'copilot') {
                        const isSaved = Boolean(savedTurnIds[turn.id]);
                        return (
                          <article key={turn.id} className="copilot-reply-card">
                            <div className="copilot-turn-header">
                              <span
                                className="copilot-badge-icon"
                                aria-hidden="true"
                              >
                                <svg
                                  width="14"
                                  height="11"
                                  viewBox="0 0 14 11"
                                  fill="none"
                                >
                                  <rect
                                    x="1"
                                    y="1.5"
                                    width="12"
                                    height="8"
                                    rx="1.5"
                                    fill="#ea7e1a"
                                  />
                                  <rect
                                    x="2.75"
                                    y="1.5"
                                    width="1.25"
                                    height="8"
                                    fill="#fdecc8"
                                  />
                                  <rect
                                    x="10"
                                    y="1.5"
                                    width="1.25"
                                    height="8"
                                    fill="#fdecc8"
                                  />
                                </svg>
                              </span>
                              <span className="copilot-sender-name">
                                {turn.senderName}
                              </span>
                              <span className="copilot-turn-time">
                                {turn.timestamp}
                              </span>
                            </div>

                            <div className="copilot-turn-body">
                              <p className="copilot-lead-text">
                                Here&apos;s a first look at{' '}
                                <strong>&ldquo;{turn.query}&rdquo;</strong>, drawn
                                from your library and the agents in this
                                workspace:
                              </p>

                              <ul className="copilot-bullets">
                                {turn.bullets.map((bullet) => (
                                  <li key={bullet.label}>
                                    <strong>{bullet.label}:</strong>{' '}
                                    {bullet.text}
                                  </li>
                                ))}
                              </ul>

                              <div className="copilot-footer">
                                <div className="copilot-ask-next">
                                  <span className="copilot-ask-next-label">
                                    Ask next
                                  </span>
                                  {turn.followUps.map((followUp) => (
                                    <button
                                      key={followUp}
                                      type="button"
                                      className="copilot-ask-next-link"
                                      onClick={() =>
                                        handleSendMessage(followUp)
                                      }
                                    >
                                      {followUp}
                                    </button>
                                  ))}
                                </div>

                                <button
                                  type="button"
                                  className={`copilot-save-btn ${isSaved ? 'saved' : ''}`}
                                  onClick={() => toggleSaveTurn(turn.id)}
                                  aria-pressed={isSaved}
                                >
                                  <Bookmark
                                    size={13}
                                    strokeWidth={1.75}
                                    fill={isSaved ? 'currentColor' : 'none'}
                                  />
                                  <span>{isSaved ? 'Saved' : 'Save'}</span>
                                </button>
                              </div>
                            </div>
                          </article>
                        );
                      }

                      return (
                        <article key={turn.id} className="copilot-user-turn">
                          <div className="copilot-turn-header">
                            <span className="copilot-user-avatar">
                              {getInitials(turn.senderName)}
                            </span>
                            <span className="copilot-sender-name">
                              {turn.senderName}
                            </span>
                            <span className="copilot-turn-time">
                              {turn.timestamp}
                            </span>
                          </div>
                          <p className="copilot-user-text">{turn.content}</p>
                        </article>
                      );
                    })}
                    <div ref={messagesEndRef} />
                  </div>
                </div>
              </div>

              <div className="coach-chat-composer-wrap">{composerCard}</div>
            </>
          ) : (
            <div className="coach-chat-empty-body">
              <div className="coach-chat-empty-inner">
                {composerCard}

                <div className="coach-try-section">
                  <p className="coach-try-label">Try one of these</p>
                  <div className="coach-try-list">
                    {suggestedPrompts.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        className="coach-try-link"
                        onClick={() => handleSendMessage(prompt)}
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {isDetailsOpen && (
          <aside
            className="coach-details-pane"
            aria-label="Project Details"
          >
            <div className="coach-details-header">
              <div className="coach-details-header-left">
                <span className="coach-details-icon-badge" aria-hidden="true">
                  <FileText size={15} strokeWidth={1.85} />
                </span>
                <h2 className="coach-details-title">Project Details</h2>
              </div>
            </div>

          <div className="coach-details-body">
            <div className="coach-details-user-card">
              <div className="coach-details-user-top">
                <div className="coach-details-user-identity">
                  <span className="atlas-member-avatar">
                    {getInitials(selectedMessage.senderName)}
                  </span>
                  <div className="coach-details-user-meta">
                    <span className="coach-details-field-label">User</span>
                    <span className="coach-details-user-name">
                      {selectedMessage.senderName}
                    </span>
                  </div>
                </div>

                <span
                  className="coach-details-time-pill"
                  title={`Requested: ${selectedMessage.sentAt}`}
                >
                  <Clock size={11} strokeWidth={2} />
                  <span>{selectedMessage.sentAt}</span>
                </span>
              </div>

              <div className="coach-details-card-divider" />

              <div className="coach-details-kv-list">
                <div className="coach-details-kv-row">
                  <Mail
                    size={14}
                    strokeWidth={1.75}
                    className="coach-details-kv-icon"
                  />
                  <div className="meta-item">
                    <span className="coach-details-field-label">Email</span>
                    <span className="meta-value project-wrap-value">
                      {selectedMessage.senderEmail}
                    </span>
                  </div>
                </div>

                <div className="coach-details-kv-row">
                  <Building2
                    size={14}
                    strokeWidth={1.75}
                    className="coach-details-kv-icon"
                  />
                  <div className="meta-item">
                    <span className="coach-details-field-label">
                      Organization
                    </span>
                    <span className="meta-value">
                      {selectedMessage.organization}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="coach-details-section">
              <span className="coach-details-section-label">Project Scope</span>
              <div className="coach-details-text-card">
                <h3 className="coach-details-scope-heading">
                  {selectedMessage.contextPack}
                </h3>
                <p className="coach-details-card-text">
                  {selectedMessage.projectSummary}
                </p>
              </div>
            </div>

            <div className="coach-details-section">
              <span className="coach-details-section-label">
                Coach Request Note
              </span>
              <div className="coach-details-note-card">
                <p className="coach-details-card-text">
                  {selectedMessage.message}
                </p>
              </div>
            </div>

            {(() => {
              const matchedUser = organizations
                .flatMap((org) => org.users)
                .find(
                  (user) =>
                    user.email.toLowerCase() ===
                    selectedMessage.senderEmail.toLowerCase(),
                );
              const knowledgePacks =
                matchedUser && matchedUser.purchasedPacks.length > 0
                  ? matchedUser.purchasedPacks
                  : DEFAULT_KNOWLEDGE_PACKS;

              return (
                <div className="coach-details-section">
                  <span className="coach-details-section-label">
                    Knowledge packs
                  </span>

                  <div className="coach-knowledge-packs-list">
                    {knowledgePacks.map((pack) => (
                      <div key={pack.id} className="coach-knowledge-pack-row">
                        <PdfFileIcon />
                        <div className="coach-knowledge-pack-info">
                          <span className="coach-knowledge-pack-title">
                            {pack.title}
                          </span>
                          <span className="coach-knowledge-pack-desc">
                            {pack.description}
                          </span>
                          <span className="coach-knowledge-pack-pages">
                            {pack.pages} pages
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}
          </div>
          </aside>
        )}
      </section>
    );
  }

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const visibleMessages = normalizedQuery
    ? messages.filter((item) =>
        [
          item.senderName,
          item.organization,
          item.hub,
          item.projectTitle,
          item.message,
        ].some((field) => field.toLowerCase().includes(normalizedQuery)),
      )
    : messages;

  return (
    <section>
      <div className="page-header">
        <div>
          <h1 className="page-title">Requests</h1>
          <p className="page-subtitle">
            Incoming messages from workspace members in Frost Atlas V2. Select a
            request to view project details.
          </p>
        </div>

        <div className="page-header-actions">
          <div className="header-search coach-requests-search">
            <SearchInput
              id="coach-requests-search"
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search by sender or message..."
            />
          </div>
        </div>
      </div>

      {visibleMessages.length === 0 ? (
        <div className="surface-card empty-state">
          No matching messages found.
        </div>
      ) : (
        <div className="coach-messages-stack">
          {visibleMessages.map((item) => (
            <button
              key={item.id}
              type="button"
              className="coach-message-card coach-message-btn"
              onClick={() => {
                setSelectedMessageId(item.id);
                setIsDetailsOpen(false);
              }}
            >
              <div className="coach-message-body">
                <div className="coach-message-main">
                  <div className="coach-sender-group">
                    <span className="atlas-member-avatar">
                      {getInitials(item.senderName)}
                    </span>
                    <div className="coach-sender-line">
                      <span className="coach-sender-name">
                        {item.senderName}
                      </span>
                      <span className="coach-request-time-pill">
                        <Clock size={11} strokeWidth={2} />
                        <span>{item.sentAt}</span>
                      </span>
                    </div>
                  </div>

                  <p className="coach-message-text">{item.message}</p>
                </div>

                <span className="coach-view-details-pill">
                  <span>View details</span>
                  <ChevronRight
                    size={14}
                    strokeWidth={2}
                    className="coach-view-details-chevron"
                  />
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
