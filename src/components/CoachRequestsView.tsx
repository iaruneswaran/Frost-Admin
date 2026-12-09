import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Bookmark,
  BookOpen,
  Building2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Code2,
  Folder,
  Home,
  LayoutGrid,
  LogOut,
  Mail,
  Mic,
  PanelRightClose,
  Pencil,
  Plus,
  Search,
  Send,
  Settings,
  SlidersHorizontal,
  Sparkles,
  SquarePen,
  Store,
  User,
  X,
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
  coachEmail?: string;
  onSignOut?: () => void;
  selectedMessageId?: string | null;
  onSelectMessageId?: (id: string | null) => void;
  coachStage?: 'brief' | 'conversation';
  onStartConversation?: () => void;
  onViewBrief?: () => void;
  isDetailsOpen?: boolean;
  onDetailsOpenChange?: (open: boolean) => void;
  focusComposerSignal?: number;
  onNewChat?: () => void;
  chatSessionVersion?: number;
}

type RightPanelTab = 'suggested' | 'overview' | 'people' | 'knowledge';
type LeftNavKey =
  | 'home'
  | 'progress'
  | 'saved'
  | 'library'
  | 'knowledge';

const HUB_ITEMS = [
  { id: 'am', short: 'AM', label: 'Automotive & Mobility Hub' },
  { id: 'ed', short: 'ED', label: 'Energy & Decarbonisation' },
  { id: 'ai', short: 'AI', label: 'AI & Automation Hub' },
] as const;

const SUGGESTED_COACHES = [
  {
    id: 'sc-priya',
    initials: 'PR',
    name: 'Priya Raman',
    subtitle: 'Partner, South Asia growth',
  },
  {
    id: 'sc-mei',
    initials: 'MT',
    name: 'Mei Lin Tan',
    subtitle: 'Principal, Southeast Asia go-to-market',
  },
];

const DEFAULT_KNOWLEDGE_PACKS: PurchasedKnowledgePack[] = [
  {
    id: 'pack-sa-ev-full',
    title: 'South Asia EV Market Outlook 2030',
    description: 'Sets out demand by country and vehicle segment.',
    pages: 91,
  },
  {
    id: 'pack-market-data',
    title: 'Market data and forecasts',
    description:
      "Market sizes, forecasts and growth rates behind the report's charts.",
    pages: 20,
  },
  {
    id: 'pack-company-profiles',
    title: 'Company profiles',
    description:
      'Short profiles of the companies the report covers: size and focus.',
    pages: 38,
  },
  {
    id: 'pack-analyst-notes',
    title: 'Analyst briefing notes',
    description:
      "The lead analyst's notes on the main findings and implications.",
    pages: 10,
  },
];

function FrostLogoMark() {
  return (
    <span className="atlas-topbar-logo-badge" aria-hidden="true">
      <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
        <path
          d="M4.5 5.25C4.5 4.56 5.06 4 5.75 4H15.5L14 7.2H7.75V9.2H12.75L11.4 12.2H7.75V16H4.5V5.25Z"
          fill="#0b66e4"
        />
      </svg>
    </span>
  );
}

function MarketInsightsPixelIcon() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#e6f4fe" />
      <rect x="9" y="10" width="4" height="4" rx="0.8" fill="#0ea5e9" />
      <rect x="19" y="10" width="4" height="4" rx="0.8" fill="#0ea5e9" />
      <rect x="9" y="18" width="4" height="4" rx="0.8" fill="#0284c7" />
      <rect x="19" y="18" width="4" height="4" rx="0.8" fill="#0284c7" />
    </svg>
  );
}

function ZeosBuilderPixelIcon() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#f3e8ff" />
      <rect x="9" y="9" width="4" height="4" rx="0.8" fill="#9333ea" />
      <rect x="19" y="9" width="4" height="4" rx="0.8" fill="#9333ea" />
      <rect x="14" y="14" width="4" height="4" rx="0.8" fill="#7e22ce" />
      <rect x="9" y="19" width="4" height="4" rx="0.8" fill="#a855f7" />
      <rect x="19" y="19" width="4" height="4" rx="0.8" fill="#a855f7" />
    </svg>
  );
}

function KnowledgePackMiniThumb() {
  return (
    <div className="atlas-kp-thumb" aria-hidden="true">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <path
          d="M4 17L9 12L13 15L20 7"
          stroke="#0b66e4"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="9" cy="12" r="1.5" fill="#0b66e4" />
        <circle cx="13" cy="15" r="1.5" fill="#0b66e4" />
        <circle cx="20" cy="7" r="1.5" fill="#0b66e4" />
      </svg>
    </div>
  );
}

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
  coachEmail = 'priya@frostatlas.io',
  onSignOut,
  selectedMessageId: controlledSelectedId,
  onSelectMessageId,
  coachStage = 'conversation',
  onStartConversation,
  onViewBrief,
  isDetailsOpen: controlledDetailsOpen,
  onDetailsOpenChange,
  focusComposerSignal = 0,
  onNewChat,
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
  const [localDetailsOpen, setLocalDetailsOpen] = useState(true);
  const isDetailsOpen = controlledDetailsOpen ?? localDetailsOpen;
  const setIsDetailsOpen = (open: boolean) => {
    setLocalDetailsOpen(open);
    onDetailsOpenChange?.(open);
  };

  const [rightPanelTab, setRightPanelTab] = useState<RightPanelTab>('suggested');
  const [activeHubId, setActiveHubId] = useState<string>('am');
  const [activeLeftNav, setActiveLeftNav] = useState<LeftNavKey>('home');
  const [sidebarSearchOpen, setSidebarSearchOpen] = useState(false);
  const [sidebarSearchQuery, setSidebarSearchQuery] = useState('');
  const [chatsExpanded, setChatsExpanded] = useState(true);
  const [showAllChats, setShowAllChats] = useState(false);
  const [coachesExpanded, setCoachesExpanded] = useState(true);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [editingTitle, setEditingTitle] = useState(false);
  const [customTitlesById, setCustomTitlesById] = useState<Record<string, string>>(
    {},
  );
  const [extraTurnsByRequest, setExtraTurnsByRequest] = useState<
    Record<string, ProjectConversationTurn[]>
  >({});

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const plusMenuRef = useRef<HTMLDivElement | null>(null);
  const accountMenuRef = useRef<HTMLDivElement | null>(null);
  const composerInputRef = useRef<HTMLTextAreaElement | null>(null);

  const selectedMessage = selectedMessageId
    ? (messages.find((item) => item.id === selectedMessageId) ?? null)
    : null;

  useEffect(() => {
    if (!promptsOpen && !accountMenuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        promptsOpen &&
        plusMenuRef.current &&
        !plusMenuRef.current.contains(event.target as Node)
      ) {
        setPromptsOpen(false);
      }
      if (
        accountMenuOpen &&
        accountMenuRef.current &&
        !accountMenuRef.current.contains(event.target as Node)
      ) {
        setAccountMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [promptsOpen, accountMenuOpen]);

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
    if (selectedMessageId && activeConversation.length > 0) {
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
    const matchedOrg = organizations.find(
      (org) =>
        org.name.toLowerCase() === selectedMessage.organization.toLowerCase(),
    );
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

    const displayedTitle =
      customTitlesById[selectedMessage.id] ?? selectedMessage.projectTitle;

    if (coachStage === 'brief') {
      const agentOutcomes = selectedMessage.agentOutcomes ?? [];
      const blockers = selectedMessage.blockers ?? [];
      const primaryCaseStudy = selectedMessage.caseStudies?.[0] ?? null;
      const coachFocus = selectedMessage.coachFocus ?? [];

      return (
        <section className="coach-brief-page">
          <div className="page-header">
            <div className="page-title-row">
              <button
                type="button"
                className="back-chevron-btn"
                onClick={() => setSelectedMessageId(null)}
                aria-label="Back to Requests"
                title="Back to Requests"
              >
                <ChevronLeft size={23} strokeWidth={1.75} />
              </button>
              <div className="coach-brief-title-group">
                <h1 className="page-title">{displayedTitle}</h1>
                <span className="coach-brief-title-dot" aria-hidden="true" />
                <span className="coach-brief-eyebrow">
                  Project Case Study Brief
                </span>
              </div>
            </div>
          </div>

          <article className="surface-card coach-brief-sheet">
            {/* 1. Client & Request Metadata Strip */}
            <header className="coach-brief-header-band">
              <div className="coach-brief-client">
                <span className="coach-brief-client-avatar">
                  {getInitials(selectedMessage.senderName)}
                </span>
                <div className="coach-brief-client-meta">
                  <div className="coach-brief-client-name">
                    {selectedMessage.senderName}
                  </div>
                  <div className="coach-brief-client-sub">
                    {selectedMessage.senderRole} ·{' '}
                    {selectedMessage.organization} ·{' '}
                    {selectedMessage.senderEmail}
                  </div>
                </div>
              </div>

              <div className="coach-brief-meta-strip">
                <div className="meta-item">
                  <span className="meta-label">Workspace Hub</span>
                  <span className="meta-value">{selectedMessage.hub}</span>
                </div>
                <div className="meta-item">
                  <span className="meta-label">Submitted</span>
                  <span className="meta-value">{selectedMessage.sentAt}</span>
                </div>
              </div>
            </header>

            {/* 2. Project Summary & Where the User Got Stuck */}
            <div className="coach-brief-split-band">
              <div className="coach-brief-overview-col">
                <h2 className="coach-brief-section-title">Project Summary</h2>
                <p className="coach-brief-objective">
                  {selectedMessage.objective ?? selectedMessage.projectSummary}
                </p>

                <blockquote className="coach-brief-quote">
                  <p className="coach-brief-quote-text">
                    &ldquo;{selectedMessage.message}&rdquo;
                  </p>
                </blockquote>
              </div>

              <div className="coach-brief-blockers-col">
                <h2 className="coach-brief-section-title">
                  Where the User Got Stuck
                </h2>

                {blockers.length > 0 ? (
                  <ol className="coach-brief-blockers-list">
                    {blockers.map((blocker, idx) => (
                      <li key={blocker.id} className="coach-brief-blocker-item">
                        <span className="coach-brief-blocker-num">
                          {idx + 1}.
                        </span>
                        <div className="coach-brief-blocker-copy">
                          <h3 className="coach-brief-blocker-title">
                            {blocker.title}
                          </h3>
                          <p className="coach-brief-blocker-detail">
                            {blocker.detail}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="coach-brief-prose">
                    Reviewing partner alignment and commercial sequencing with
                    the Growth Coach.
                  </p>
                )}
              </div>
            </div>

            {/* 3. Agents Used & Outputs Delivered */}
            <section className="coach-brief-section">
              <div className="coach-brief-section-head">
                <h2 className="coach-brief-section-title">
                  Agents Used &amp; Outputs Delivered
                </h2>
              </div>

              <div className="coach-brief-agents-ledger">
                {(agentOutcomes.length > 0
                  ? agentOutcomes
                  : selectedMessage.agentsInvolved.map((name, index) => ({
                      id: `fallback-ao-${index}`,
                      agentName: name,
                      agentRole: 'Project Agent',
                      promptedTask: selectedMessage.projectSummary,
                      outputDelivered: selectedMessage.contextPack,
                      gapOrLimitation:
                        'Awaiting coach review to resolve strategic trade-offs.',
                      tokensUsed: '—',
                      ranAt: selectedMessage.sentAt,
                    }))
                ).map((item) => (
                  <div key={item.id} className="coach-brief-agent-row">
                    <div className="coach-brief-agent-id">
                      <span className="coach-brief-agent-avatar">
                        {getInitials(item.agentName)}
                      </span>
                      <div className="coach-brief-agent-id-copy">
                        <div className="coach-brief-agent-name">
                          {item.agentName}
                        </div>
                        <div className="coach-brief-agent-meta">
                          {item.tokensUsed} · {item.ranAt}
                        </div>
                      </div>
                    </div>

                    <div className="coach-brief-agent-findings">
                      <div className="coach-brief-finding-line">
                        <span className="coach-brief-finding-label">
                          Output Received
                        </span>
                        <span className="coach-brief-finding-text coach-brief-finding-strong">
                          {item.outputDelivered}
                        </span>
                      </div>

                      <div className="coach-brief-finding-gap">
                        <span className="coach-brief-finding-label">
                          Where it Stopped
                        </span>
                        <span className="coach-brief-finding-text">
                          {item.gapOrLimitation}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 4. Single Reference Case Study */}
            {primaryCaseStudy && (
              <section className="coach-brief-section">
                <div className="coach-brief-case-top">
                  <div className="coach-brief-case-heading">
                    <h2 className="coach-brief-section-title">Case Study</h2>
                    <span className="coach-brief-case-dot" aria-hidden="true" />
                    <span className="coach-brief-case-title">
                      {primaryCaseStudy.title}
                    </span>
                    <span className="coach-brief-case-sector">
                      ({primaryCaseStudy.regionOrSector})
                    </span>
                  </div>
                  <span className="coach-brief-case-outcome">
                    {primaryCaseStudy.outcomeMetric}
                  </span>
                </div>

                <div className="coach-brief-case-columns">
                  <div className="coach-brief-case-col">
                    <span className="coach-brief-col-label">Problem</span>
                    <p className="coach-brief-col-text">
                      {primaryCaseStudy.problem}
                    </p>
                  </div>
                  <div className="coach-brief-case-col">
                    <span className="coach-brief-col-label">
                      Coaching Approach
                    </span>
                    <p className="coach-brief-col-text">
                      {primaryCaseStudy.approach}
                    </p>
                  </div>
                  <div className="coach-brief-case-col">
                    <span className="coach-brief-col-label">Result</span>
                    <p className="coach-brief-col-text">
                      {primaryCaseStudy.result}
                    </p>
                  </div>
                </div>
              </section>
            )}

            {/* 5. Knowledge Packs & Session Focus */}
            <div className="coach-brief-footer-split">
              <div>
                <h2 className="coach-brief-section-title">Knowledge Packs</h2>
                <div className="coach-brief-packs-list">
                  {knowledgePacks.slice(0, 3).map((pack) => (
                    <div key={pack.id} className="coach-brief-pack-row">
                      <PdfFileIcon />
                      <div className="coach-brief-pack-copy">
                        <div className="coach-brief-pack-title">
                          {pack.title}
                        </div>
                        <div className="coach-brief-pack-meta">
                          {pack.pages} pages
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="coach-brief-agenda-col">
                <h2 className="coach-brief-section-title">Session Focus</h2>
                <ol className="coach-brief-agenda-list">
                  {(coachFocus.length > 0
                    ? coachFocus
                    : [
                        `Confirm ${selectedMessage.senderName}'s priority decision criteria and timeline.`,
                        'Resolve trade-offs left open by agent research outputs.',
                        'Agree on immediate next steps inside the project workspace.',
                      ]
                  ).map((point, index) => (
                    <li key={point} className="coach-brief-agenda-item">
                      <span className="coach-brief-agenda-step">
                        {index + 1}.
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            <footer className="coach-brief-actions-bar">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setSelectedMessageId(null)}
              >
                Back to Requests
              </button>

              <button
                type="button"
                className="btn btn-primary coach-brief-start-btn"
                onClick={() => onStartConversation?.()}
              >
                <span>Start Conversation</span>
                <ArrowRight size={15} strokeWidth={2} />
              </button>
            </footer>
          </article>
        </section>
      );
    }

    const displayedSubtitle =
      selectedMessage.id === 'msg-1'
        ? 'Global EV charging, software, and lifecycle services forecast 2027'
        : selectedMessage.projectSummary;

    const activeHub =
      HUB_ITEMS.find((h) => h.id === activeHubId) ?? HUB_ITEMS[0];

    const tokenDisplay = (matchedOrg?.availableCredits ?? '7,631').replace(
      /\+$/,
      '',
    );

    const suggestedPrompts = [
      `What is driving growth in ${displayedTitle}?`,
      `Who are the five strongest competitors in ${displayedTitle}, and how do they differ?`,
      'Draft an executive summary with strengths, weaknesses, opportunities and threats.',
    ];

    const hasConversation = activeConversation.length > 0;

    // Order chats so EV Market Expansion 2027 + the 4 key chats match cleanly
    const orderedChats = [
      messages.find((m) => m.id === 'msg-1'),
      messages.find((m) => m.id === 'msg-3'),
      messages.find((m) => m.id === 'msg-4'),
      messages.find((m) => m.id === 'msg-5'),
      messages.find((m) => m.id === 'msg-6'),
      messages.find((m) => m.id === 'msg-2'),
    ].filter((m): m is CoachRequestMessage => Boolean(m));

    const normalizedSideQuery = sidebarSearchQuery.trim().toLowerCase();
    const searchedChats = normalizedSideQuery
      ? orderedChats.filter((c) =>
          (customTitlesById[c.id] ?? c.projectTitle)
            .toLowerCase()
            .includes(normalizedSideQuery),
        )
      : orderedChats;

    const visibleChats =
      showAllChats || normalizedSideQuery
        ? searchedChats
        : searchedChats.slice(0, 5);

    const composerCard = (
      <form
        className="atlas-composer-card"
        onSubmit={handleComposerSubmit}
      >
        <div ref={plusMenuRef} className="coach-composer-plus-wrap">
          <button
            type="button"
            className="atlas-composer-plus-btn"
            onClick={() => setPromptsOpen((prev) => !prev)}
            aria-label="Insert suggested prompt"
            aria-expanded={promptsOpen}
            title="Suggested prompts"
          >
            <Plus size={15} strokeWidth={2} />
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
          className="atlas-composer-input"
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
            <Mic size={16} strokeWidth={1.75} />
          </button>

          <button
            type="submit"
            disabled={!draftMessage.trim()}
            className="atlas-composer-send-btn"
            aria-label="Send message"
            title="Send message"
          >
            <Send size={14} strokeWidth={2} />
          </button>
        </div>
      </form>
    );

    return (
      <div className="atlas-conv-shell">
        {/* Top Navy Header Bar */}
        <header className="atlas-topbar">
          <div className="atlas-topbar-left">
            <div className="atlas-topbar-brand">
              <FrostLogoMark />
              <span className="atlas-topbar-brand-name">Frost Atlas</span>
            </div>

            <span className="atlas-topbar-project-title">{displayedTitle}</span>
          </div>

          <div className="atlas-topbar-right">
            <button
              type="button"
              className={`atlas-topbar-suggested-pill ${isDetailsOpen ? 'active' : ''}`}
              onClick={() => {
                if (isDetailsOpen && rightPanelTab === 'suggested') {
                  setIsDetailsOpen(false);
                } else {
                  setRightPanelTab('suggested');
                  setIsDetailsOpen(true);
                }
              }}
            >
              <Sparkles size={13} strokeWidth={1.9} />
              <span>Suggested</span>
            </button>

            <button
              type="button"
              className="atlas-topbar-icon-btn"
              aria-label="Notifications"
              title="Notifications"
              onClick={() => {
                setRightPanelTab('overview');
                setIsDetailsOpen(true);
              }}
            >
              <Bell size={15} strokeWidth={1.75} />
            </button>

            <button
              type="button"
              className="atlas-topbar-icon-btn"
              aria-label="Project controls"
              title="Project Details"
              onClick={() => {
                setRightPanelTab('people');
                setIsDetailsOpen(true);
              }}
            >
              <SlidersHorizontal size={15} strokeWidth={1.75} />
            </button>

            <div className="atlas-topbar-tokens-pill">
              <span className="atlas-tokens-bar-dot" aria-hidden="true" />
              <span className="atlas-tokens-val">{tokenDisplay}</span>
              <span className="atlas-tokens-unit">tokens</span>
            </div>
          </div>
        </header>

        {/* Main 4-Column Body */}
        <div className="atlas-conv-body">
          {/* 1. Far-left Hub Rail */}
          <aside className="atlas-hub-rail" aria-label="Workspace hubs">
            <div className="atlas-hub-rail-top">
              {HUB_ITEMS.map((hub) => {
                const isActive = activeHubId === hub.id;
                return (
                  <button
                    key={hub.id}
                    type="button"
                    className={`atlas-hub-circle ${isActive ? 'active' : ''}`}
                    onClick={() => setActiveHubId(hub.id)}
                    title={hub.label}
                    aria-label={hub.label}
                  >
                    {hub.short}
                  </button>
                );
              })}

              <button
                type="button"
                className="atlas-hub-circle icon-only"
                title="Builder & Agents"
                aria-label="Builder & Agents"
                onClick={() => {
                  setRightPanelTab('suggested');
                  setIsDetailsOpen(true);
                }}
              >
                <Code2 size={15} strokeWidth={1.75} />
              </button>

              <button
                type="button"
                className="atlas-hub-circle icon-only"
                title="Knowledge Marketplace"
                aria-label="Knowledge Marketplace"
                onClick={() => {
                  setRightPanelTab('knowledge');
                  setIsDetailsOpen(true);
                }}
              >
                <Store size={15} strokeWidth={1.75} />
              </button>
            </div>

            <button
              type="button"
              className="atlas-hub-back-btn"
              onClick={() => {
                setSelectedMessageId(null);
                setDraftMessage('');
                setPromptsOpen(false);
                setIsListening(false);
                setIsDetailsOpen(false);
              }}
              title="Back to Requests"
              aria-label="Back to Requests"
            >
              <ArrowLeft size={16} strokeWidth={1.85} />
            </button>
          </aside>

          {/* 2. Left Workspace Sidebar */}
          <aside className="atlas-left-nav" aria-label="Hub workspace menu">
            <div className="atlas-left-nav-scroll">
              <div className="atlas-left-hub-header">
                <h2 className="atlas-left-hub-title">{activeHub.label}</h2>
              </div>

              <div className="atlas-left-quick-row">
                {sidebarSearchOpen ? (
                  <div className="sidebar-expanded-search">
                    <Search
                      size={14}
                      strokeWidth={1.75}
                      className="sidebar-expanded-search-icon"
                    />
                    <input
                      type="text"
                      value={sidebarSearchQuery}
                      autoFocus
                      onChange={(e) => setSidebarSearchQuery(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Escape') {
                          setSidebarSearchQuery('');
                          setSidebarSearchOpen(false);
                        }
                      }}
                      placeholder="Search chats..."
                      className="sidebar-expanded-search-input"
                    />
                    <button
                      type="button"
                      className="sidebar-expanded-search-close"
                      onClick={() => {
                        setSidebarSearchQuery('');
                        setSidebarSearchOpen(false);
                      }}
                      aria-label="Close search"
                    >
                      <X size={13} strokeWidth={1.85} />
                    </button>
                  </div>
                ) : (
                  <>
                    <button
                      type="button"
                      className="atlas-ask-project-btn"
                      onClick={() => composerInputRef.current?.focus()}
                    >
                      <span className="atlas-ask-mic-dot" aria-hidden="true">
                        <Mic size={12} strokeWidth={2.2} />
                      </span>
                      <span>Ask about project</span>
                    </button>

                    <button
                      type="button"
                      className="atlas-side-search-btn"
                      onClick={() => setSidebarSearchOpen(true)}
                      aria-label="Search chats"
                      title="Search chats"
                    >
                      <Search size={14} strokeWidth={1.75} />
                    </button>
                  </>
                )}
              </div>

              <button
                type="button"
                className="atlas-new-chat-btn"
                onClick={() => {
                  setActiveLeftNav('home');
                  onNewChat?.();
                  composerInputRef.current?.focus();
                }}
              >
                <SquarePen size={14} strokeWidth={1.85} />
                <span>New chat</span>
              </button>

              <nav className="atlas-left-menu-list" aria-label="Workspace tools">
                {(
                  [
                    {
                      key: 'home',
                      label: 'Home',
                      icon: <Home size={15} strokeWidth={1.75} />,
                    },
                    {
                      key: 'progress',
                      label: 'Project progress',
                      icon: <LayoutGrid size={15} strokeWidth={1.75} />,
                    },
                    {
                      key: 'saved',
                      label: 'Saved items',
                      icon: <Bookmark size={15} strokeWidth={1.75} />,
                    },
                    {
                      key: 'library',
                      label: 'Library',
                      icon: <BookOpen size={15} strokeWidth={1.75} />,
                    },
                    {
                      key: 'knowledge',
                      label: 'Knowledge packs',
                      icon: <Folder size={15} strokeWidth={1.75} />,
                    },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    className={`atlas-left-menu-item ${activeLeftNav === item.key ? 'active' : ''}`}
                    onClick={() => {
                      setActiveLeftNav(item.key);
                      if (item.key === 'knowledge') {
                        setRightPanelTab('knowledge');
                        setIsDetailsOpen(true);
                      } else if (item.key === 'progress') {
                        setRightPanelTab('overview');
                        setIsDetailsOpen(true);
                      }
                    }}
                  >
                    <span className="atlas-left-menu-icon">{item.icon}</span>
                    <span>{item.label}</span>
                  </button>
                ))}
              </nav>

              {/* Chats List */}
              <div className="atlas-side-group">
                <div className="atlas-side-group-header">
                  <button
                    type="button"
                    className="atlas-side-group-toggle"
                    onClick={() => setChatsExpanded((prev) => !prev)}
                  >
                    <ChevronDown
                      size={13}
                      strokeWidth={1.9}
                      className={`atlas-side-chevron ${chatsExpanded ? '' : 'collapsed'}`}
                    />
                    <span>Chats</span>
                  </button>
                  <button
                    type="button"
                    className="atlas-side-group-add"
                    onClick={() => onNewChat?.()}
                    aria-label="New chat"
                    title="New chat"
                  >
                    <Plus size={14} strokeWidth={1.85} />
                  </button>
                </div>

                {chatsExpanded && (
                  <div className="atlas-side-chats-list">
                    {visibleChats.map((chat) => {
                      const isActive = chat.id === selectedMessage.id;
                      const chatLabel =
                        customTitlesById[chat.id] ?? chat.projectTitle;
                      return (
                        <button
                          key={chat.id}
                          type="button"
                          className={`atlas-side-chat-item ${isActive ? 'active' : ''}`}
                          onClick={() => {
                            setSelectedMessageId(chat.id);
                            setEditingTitle(false);
                          }}
                          title={chatLabel}
                        >
                          {chatLabel}
                        </button>
                      );
                    })}

                    {searchedChats.length > 5 && !normalizedSideQuery && (
                      <button
                        type="button"
                        className="atlas-side-show-toggle"
                        onClick={() => setShowAllChats((prev) => !prev)}
                      >
                        {showAllChats ? 'Show fewer' : 'Show more'}
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Growth Coaches Section */}
              <div className="atlas-side-group">
                <div className="atlas-side-group-header">
                  <button
                    type="button"
                    className="atlas-side-group-toggle"
                    onClick={() => setCoachesExpanded((prev) => !prev)}
                  >
                    <ChevronDown
                      size={13}
                      strokeWidth={1.9}
                      className={`atlas-side-chevron ${coachesExpanded ? '' : 'collapsed'}`}
                    />
                    <span>Growth coaches</span>
                  </button>
                </div>

                {coachesExpanded && (
                  <div className="atlas-side-coach-row">
                    <span className="atlas-side-coach-avatar">
                      SJ
                      <span className="atlas-online-dot" aria-hidden="true" />
                    </span>
                    <span className="atlas-side-coach-name">
                      Dr. Sarah Jenkins
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Member / Account Footer */}
            <div ref={accountMenuRef} className="atlas-left-user-footer">
              <div className="atlas-left-user-info">
                <span className="atlas-left-user-avatar">
                  {getInitials(selectedMessage.senderName)}
                  <span className="atlas-online-dot" aria-hidden="true" />
                </span>
                <div className="atlas-left-user-meta">
                  <span className="atlas-left-user-name">
                    {selectedMessage.senderName}
                  </span>
                  <span className="atlas-left-user-role">Member</span>
                </div>
              </div>

              <button
                type="button"
                className="atlas-left-settings-btn"
                onClick={() => setAccountMenuOpen((prev) => !prev)}
                aria-label="Account settings"
                title="Account & Sign out"
              >
                <Settings size={15} strokeWidth={1.75} />
              </button>

              {accountMenuOpen && (
                <div className="atlas-account-menu-popover">
                  <div className="atlas-account-menu-head">
                    <div className="account-popover-name">{coachName}</div>
                    <div className="account-popover-email">{coachEmail}</div>
                  </div>
                  {onViewBrief && (
                    <button
                      type="button"
                      className="popover-signout-btn"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        onViewBrief();
                      }}
                    >
                      <BookOpen size={14} strokeWidth={1.75} />
                      <span>View Case Study Brief</span>
                    </button>
                  )}
                  <button
                    type="button"
                    className="popover-signout-btn"
                    onClick={() => {
                      setAccountMenuOpen(false);
                      setSelectedMessageId(null);
                    }}
                  >
                    <ArrowLeft size={14} strokeWidth={1.75} />
                    <span>Back to Requests</span>
                  </button>
                  {onSignOut && (
                    <button
                      type="button"
                      className="popover-signout-btn"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        onSignOut();
                      }}
                    >
                      <LogOut size={14} strokeWidth={1.75} />
                      <span>Sign out</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </aside>

          {/* 3. Center Sky-Washed Conversation Workspace */}
          <main className="atlas-center-canvas">
            {hasConversation ? (
              <div className="atlas-center-thread-layout">
                <div className="atlas-center-header-compact">
                  <div className="atlas-center-title-row">
                    {editingTitle ? (
                      <input
                        type="text"
                        autoFocus
                        className="atlas-center-title-input"
                        value={displayedTitle}
                        onChange={(e) =>
                          setCustomTitlesById((prev) => ({
                            ...prev,
                            [selectedMessage.id]: e.target.value,
                          }))
                        }
                        onBlur={() => setEditingTitle(false)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === 'Escape') {
                            setEditingTitle(false);
                          }
                        }}
                      />
                    ) : (
                      <>
                        <h1 className="atlas-center-title">{displayedTitle}</h1>
                        <button
                          type="button"
                          className="atlas-title-edit-btn"
                          onClick={() => setEditingTitle(true)}
                          aria-label="Edit project title"
                          title="Rename"
                        >
                          <Pencil size={14} strokeWidth={1.75} />
                        </button>
                      </>
                    )}
                  </div>
                  <p className="atlas-center-subtitle">{displayedSubtitle}</p>
                </div>

                <div className="atlas-thread-scroll">
                  <div className="atlas-thread-inner">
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

                <div className="atlas-center-bottom-composer">{composerCard}</div>
              </div>
            ) : (
              <div className="atlas-center-empty-layout">
                <div className="atlas-center-empty-inner">
                  <div className="atlas-center-title-row">
                    {editingTitle ? (
                      <input
                        type="text"
                        autoFocus
                        className="atlas-center-title-input"
                        value={displayedTitle}
                        onChange={(e) =>
                          setCustomTitlesById((prev) => ({
                            ...prev,
                            [selectedMessage.id]: e.target.value,
                          }))
                        }
                        onBlur={() => setEditingTitle(false)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === 'Escape') {
                            setEditingTitle(false);
                          }
                        }}
                      />
                    ) : (
                      <>
                        <h1 className="atlas-center-title">{displayedTitle}</h1>
                        <button
                          type="button"
                          className="atlas-title-edit-btn"
                          onClick={() => setEditingTitle(true)}
                          aria-label="Edit project title"
                          title="Rename"
                        >
                          <Pencil size={14} strokeWidth={1.75} />
                        </button>
                      </>
                    )}
                  </div>
                  <p className="atlas-center-subtitle">{displayedSubtitle}</p>

                  <div className="atlas-center-empty-composer">
                    {composerCard}
                  </div>

                  <div className="atlas-try-prompts-block">
                    <span className="atlas-try-prompts-label">
                      Try one of these
                    </span>
                    <div className="atlas-try-prompts-list">
                      {suggestedPrompts.map((prompt) => (
                        <button
                          key={prompt}
                          type="button"
                          className="atlas-try-prompt-pill"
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
          </main>

          {/* 4. Right Suggested / Details Panel */}
          {isDetailsOpen && (
            <aside className="atlas-right-panel" aria-label="Suggested panel">
              <div className="atlas-right-panel-topbar">
                <button
                  type="button"
                  className={`atlas-right-tab-pill ${rightPanelTab === 'suggested' ? 'active' : ''}`}
                  onClick={() => setRightPanelTab('suggested')}
                >
                  <Sparkles size={13} strokeWidth={1.9} />
                  <span>Suggested</span>
                </button>

                <div className="atlas-right-tab-icons">
                  <button
                    type="button"
                    className={`atlas-right-icon-tab ${rightPanelTab === 'overview' ? 'active' : ''}`}
                    onClick={() => setRightPanelTab('overview')}
                    title="Agents & Project Scope"
                    aria-label="Agents & Project Scope"
                  >
                    <LayoutGrid size={15} strokeWidth={1.75} />
                  </button>
                  <button
                    type="button"
                    className={`atlas-right-icon-tab ${rightPanelTab === 'people' ? 'active' : ''}`}
                    onClick={() => setRightPanelTab('people')}
                    title="Member & Coach Details"
                    aria-label="Member & Coach Details"
                  >
                    <User size={15} strokeWidth={1.75} />
                  </button>
                  <button
                    type="button"
                    className={`atlas-right-icon-tab ${rightPanelTab === 'knowledge' ? 'active' : ''}`}
                    onClick={() => setRightPanelTab('knowledge')}
                    title="Knowledge packs"
                    aria-label="Knowledge packs"
                  >
                    <Folder size={15} strokeWidth={1.75} />
                  </button>
                  <button
                    type="button"
                    className="atlas-right-icon-tab"
                    onClick={() => setIsDetailsOpen(false)}
                    title="Collapse panel"
                    aria-label="Collapse panel"
                  >
                    <PanelRightClose size={15} strokeWidth={1.75} />
                  </button>
                </div>
              </div>

              <div className="atlas-right-panel-scroll">
                {rightPanelTab === 'suggested' && (
                  <div className="atlas-suggested-stack">
                    {/* Agents */}
                    <div className="atlas-right-section">
                      <span className="atlas-right-section-label">Agents</span>

                      <button
                        type="button"
                        className="atlas-suggested-agent-row"
                        onClick={() =>
                          handleSendMessage(
                            `Run Market Insights analysis for ${displayedTitle}.`,
                          )
                        }
                      >
                        <MarketInsightsPixelIcon />
                        <div className="atlas-suggested-agent-copy">
                          <div className="atlas-suggested-agent-title">
                            Market Insights
                          </div>
                          <div className="atlas-suggested-agent-desc">
                            Quick, sourced answers about any market you follow.
                          </div>
                        </div>
                      </button>

                      <button
                        type="button"
                        className="atlas-suggested-agent-row"
                        onClick={() =>
                          handleSendMessage(
                            `Configure a custom workflow in ZEOS AI Builder for ${displayedTitle}.`,
                          )
                        }
                      >
                        <ZeosBuilderPixelIcon />
                        <div className="atlas-suggested-agent-copy">
                          <div className="atlas-suggested-agent-title">
                            ZEOS AI Builder
                          </div>
                          <div className="atlas-suggested-agent-desc">
                            Build your own agents and apps without writing code.
                          </div>
                        </div>
                      </button>
                    </div>

                    {/* Featured App Card */}
                    <div className="atlas-featured-app-card">
                      <span className="atlas-app-badge">App</span>
                      <div className="atlas-featured-app-title">
                        Revenue Leakage Analyser
                      </div>
                      <p className="atlas-featured-app-desc">
                        Build an app that catches discounts above the agreed
                        rate before orders go out.
                      </p>
                      <button
                        type="button"
                        className="atlas-build-now-link"
                        onClick={() =>
                          handleSendMessage(
                            'Help me build a Revenue Leakage Analyser app for commercial partner pricing.',
                          )
                        }
                      >
                        Build now
                      </button>
                    </div>

                    {/* Growth coaches */}
                    <div className="atlas-right-section">
                      <span className="atlas-right-section-label">
                        Growth coaches
                      </span>

                      {SUGGESTED_COACHES.map((coach) => (
                        <button
                          key={coach.id}
                          type="button"
                          className="atlas-suggested-coach-row"
                          onClick={() =>
                            handleSendMessage(
                              `Prepare a briefing note to share with ${coach.name}.`,
                            )
                          }
                        >
                          <span className="atlas-teal-coach-avatar">
                            {coach.initials}
                          </span>
                          <div className="atlas-suggested-agent-copy">
                            <div className="atlas-suggested-agent-title">
                              {coach.name}
                            </div>
                            <div className="atlas-suggested-agent-desc">
                              {coach.subtitle}
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>

                    {/* Knowledge packs */}
                    <div className="atlas-right-section">
                      <span className="atlas-right-section-label">
                        Knowledge packs
                      </span>

                      <div className="atlas-kp-list">
                        {knowledgePacks.slice(0, 2).map((pack) => (
                          <button
                            key={pack.id}
                            type="button"
                            className="atlas-kp-mini-card"
                            onClick={() =>
                              handleSendMessage(
                                `Summarize key takeaways from ${pack.title}.`,
                              )
                            }
                          >
                            <KnowledgePackMiniThumb />
                            <div className="atlas-suggested-agent-copy">
                              <div className="atlas-suggested-agent-title">
                                {pack.title}
                              </div>
                              <div className="atlas-suggested-agent-desc">
                                {pack.description}
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {rightPanelTab === 'overview' && (
                  <div className="atlas-suggested-stack">
                    <div className="coach-details-section">
                      <span className="coach-details-section-label">
                        Project Scope
                      </span>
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

                    {onViewBrief && (
                      <button
                        type="button"
                        className="btn btn-secondary coach-brief-return-btn"
                        onClick={onViewBrief}
                      >
                        <BookOpen size={14} strokeWidth={1.75} />
                        <span>Open Case Study Brief</span>
                      </button>
                    )}
                  </div>
                )}

                {rightPanelTab === 'people' && (
                  <div className="atlas-suggested-stack">
                    <div className="coach-details-user-card">
                      <div className="coach-details-user-top">
                        <div className="coach-details-user-identity">
                          <span className="atlas-member-avatar">
                            {getInitials(selectedMessage.senderName)}
                          </span>
                          <div className="coach-details-user-meta">
                            <span className="coach-details-field-label">
                              User
                            </span>
                            <span className="coach-details-user-name">
                              {selectedMessage.senderName}
                            </span>
                          </div>
                        </div>
                        <span className="coach-details-time-pill">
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
                            <span className="coach-details-field-label">
                              Email
                            </span>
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

                    <div className="atlas-right-section">
                      <span className="atlas-right-section-label">
                        Growth coaches
                      </span>
                      {SUGGESTED_COACHES.map((coach) => (
                        <div key={coach.id} className="atlas-suggested-coach-row">
                          <span className="atlas-teal-coach-avatar">
                            {coach.initials}
                          </span>
                          <div className="atlas-suggested-agent-copy">
                            <div className="atlas-suggested-agent-title">
                              {coach.name}
                            </div>
                            <div className="atlas-suggested-agent-desc">
                              {coach.subtitle}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {rightPanelTab === 'knowledge' && (
                  <div className="atlas-suggested-stack">
                    <div className="coach-details-section">
                      <span className="coach-details-section-label">
                        Knowledge packs
                      </span>
                      <div className="coach-knowledge-packs-list">
                        {knowledgePacks.map((pack) => (
                          <div
                            key={pack.id}
                            className="coach-knowledge-pack-row"
                          >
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
                  </div>
                )}
              </div>
            </aside>
          )}
        </div>
      </div>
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
                setIsDetailsOpen(true);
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
