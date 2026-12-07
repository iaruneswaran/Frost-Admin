import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  Folder,
  Mail,
  Mic,
  Plus,
  Send,
  Sparkles,
} from 'lucide-react';
import type {
  CoachRequestMessage,
  Organization,
  ProjectConversationTurn,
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

export function CoachRequestsView({
  messages,
  organizations = [],
  coachName = 'Growth Coach',
  selectedMessageId: controlledSelectedId,
  onSelectMessageId,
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
  const [localDetailsOpen, setLocalDetailsOpen] = useState(false);
  const isDetailsOpen = controlledDetailsOpen ?? localDetailsOpen;
  const setIsDetailsOpen = (open: boolean) => {
    setLocalDetailsOpen(open);
    onDetailsOpenChange?.(open);
  };
  const [extraTurnsByRequest, setExtraTurnsByRequest] = useState<
    Record<string, ProjectConversationTurn[]>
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

  const baseConversation: ProjectConversationTurn[] =
    selectedMessage && chatSessionVersion === 0
      ? selectedMessage.conversation
      : [];

  const activeConversation: ProjectConversationTurn[] = activeTurnKey
    ? [...baseConversation, ...(extraTurnsByRequest[activeTurnKey] ?? [])]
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

    const coachTurn: ProjectConversationTurn = {
      id: `coach-turn-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      senderType: 'coach',
      senderName: coachName,
      roleLabel: 'Growth Coach',
      timestamp: time,
      content: text,
    };

    setExtraTurnsByRequest((prev) => ({
      ...prev,
      [activeTurnKey]: [...(prev[activeTurnKey] ?? []), coachTurn],
    }));

    if (!textOverride) {
      setDraftMessage('');
    }
    setPromptsOpen(false);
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
    const displayedTitle = selectedMessage.projectTitle;

    const suggestedPrompts = [
      `What is driving growth in ${displayedTitle}?`,
      `Who are the five strongest competitors in ${displayedTitle}, and how do they differ?`,
      'Draft an executive summary with strengths, weaknesses, opportunities and threats.',
    ];

    const hasConversation = activeConversation.length > 0;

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
          placeholder={
            isListening
              ? 'Listening...'
              : `Reply to ${selectedMessage.senderName}...`
          }
          className="coach-composer-input"
          aria-label={`Reply to ${selectedMessage.senderName}`}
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
                      setIsListening(false);
                      setIsDetailsOpen(false);
                    }}
                    aria-label="Back to Requests"
                    title="Back to Requests"
                  >
                    <ChevronLeft size={20} strokeWidth={1.75} />
                  </button>

                  <h1 className="coach-chat-title">{displayedTitle}</h1>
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
                      const isCoach = turn.senderType === 'coach';
                      const displayName = isCoach ? coachName : turn.senderName;

                      return (
                        <article key={turn.id} className="copilot-user-turn">
                          <div className="copilot-turn-header">
                            <span
                              className={
                                isCoach
                                  ? 'coach-turn-avatar'
                                  : 'copilot-user-avatar'
                              }
                            >
                              {getInitials(displayName)}
                            </span>
                            <span className="copilot-sender-name">
                              {displayName}
                            </span>
                          </div>
                          <p className="copilot-user-text">{turn.content}</p>
                          <span className="copilot-turn-time">
                            {turn.timestamp}
                          </span>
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
              <div className="coach-chat-empty-inner">{composerCard}</div>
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
              placeholder="Search by sender, project, or message..."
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

                  <div className="coach-request-project">
                    <Folder size={13} strokeWidth={2} />
                    <span>{item.projectTitle}</span>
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
