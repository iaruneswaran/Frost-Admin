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
    <span
      className="w-[28px] h-[28px] rounded-[7px] bg-white inline-flex items-center justify-center shrink-0 shadow-[0_1px_2px_rgba(0,0,0,0.16)]"
      aria-hidden="true"
    >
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
    <div
      className="w-[38px] h-[34px] rounded-[7px] bg-[linear-gradient(135deg,#f8fafc_0%,#e6f2ff_100%)] border border-[#e2e8f0] inline-flex items-center justify-center shrink-0"
      aria-hidden="true"
    >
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
        <section className="w-full">
          <div className="flex items-center justify-between gap-x-[20px] gap-y-[12px] min-h-[32px] mb-4 flex-wrap">
            <div className="flex items-center gap-[6px] min-h-[36px]">
              <button
                type="button"
                className="p-0 border-0 bg-transparent text-[var(--text-secondary)] inline-flex items-center justify-center shrink-0 cursor-pointer -ml-1 transition-colors duration-150 hover:text-[var(--text-primary)]"
                onClick={() => setSelectedMessageId(null)}
                aria-label="Back to Requests"
                title="Back to Requests"
              >
                <ChevronLeft size={23} strokeWidth={1.75} />
              </button>
              <div className="flex flex-wrap items-center gap-[12px]">
                <h1 className="m-0 text-[20px] font-semibold tracking-[-0.025em] text-[var(--text-primary)] leading-[1.25]">
                  {displayedTitle}
                </h1>
                <span
                  className="w-[6px] h-[6px] rounded-full bg-[var(--text-primary)] inline-block shrink-0"
                  aria-hidden="true"
                />
                <span className="text-[20px] font-semibold tracking-[-0.025em] text-[var(--text-primary)] leading-[1.25]">
                  Project Case Study Brief
                </span>
              </div>
            </div>
          </div>

          <article className="bg-[var(--bg-surface)] border-0 rounded-[var(--radius-lg)] shadow-[var(--shadow-card)] py-[36px] px-[44px] max-[960px]:py-[24px] max-[960px]:px-[22px]">
            {/* 1. Client & Request Metadata Strip */}
            <header className="flex flex-wrap items-center justify-between gap-x-[36px] gap-y-[20px] pb-[28px] border-b border-[var(--border-subtle)]">
              <div className="flex items-center gap-[14px] min-w-0">
                <span className="w-[40px] h-[40px] rounded-full bg-[#061b41] text-white text-[13px] font-bold inline-flex items-center justify-center shrink-0">
                  {getInitials(selectedMessage.senderName)}
                </span>
                <div className="flex flex-col gap-[2px] min-w-0">
                  <div className="text-[15px] font-semibold text-[var(--text-primary)]">
                    {selectedMessage.senderName}
                  </div>
                  <div className="text-[13px] text-[var(--text-muted)] break-words">
                    {selectedMessage.senderRole} ·{' '}
                    {selectedMessage.organization} ·{' '}
                    {selectedMessage.senderEmail}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-start gap-x-[36px] gap-y-[16px]">
                <div className="flex flex-col gap-[2px] min-w-0">
                  <span className="text-[11px] text-[var(--text-muted)]">
                    Workspace Hub
                  </span>
                  <span className="text-[12.5px] font-medium text-[var(--text-primary)] whitespace-nowrap overflow-hidden text-ellipsis">
                    {selectedMessage.hub}
                  </span>
                </div>
                <div className="flex flex-col gap-[2px] min-w-0">
                  <span className="text-[11px] text-[var(--text-muted)]">
                    Submitted
                  </span>
                  <span className="text-[12.5px] font-medium text-[var(--text-primary)] whitespace-nowrap overflow-hidden text-ellipsis">
                    {selectedMessage.sentAt}
                  </span>
                </div>
              </div>
            </header>

            {/* 2. Project Summary & Where the User Got Stuck */}
            <div className="grid grid-cols-2 gap-[52px] py-[32px] border-b border-[var(--border-subtle)] max-[960px]:grid-cols-1 max-[960px]:gap-[24px]">
              <div className="flex flex-col gap-[16px]">
                <h2 className="m-0 text-[15px] font-semibold text-[var(--text-primary)] leading-[1.35]">
                  Project Summary
                </h2>
                <p className="m-0 text-[14.5px] font-medium text-[var(--text-primary)] leading-[1.65]">
                  {selectedMessage.objective ?? selectedMessage.projectSummary}
                </p>

                <blockquote className="mt-[4px] mx-0 mb-0 py-[4px] pr-0 pl-[18px] border-l-[2.5px] border-l-[#061b41]">
                  <p className="m-0 text-[13.5px] text-[var(--text-secondary)] leading-[1.65]">
                    &ldquo;{selectedMessage.message}&rdquo;
                  </p>
                </blockquote>
              </div>

              <div className="pl-[40px] border-l border-l-[var(--border-subtle)] flex flex-col gap-[16px] max-[960px]:pl-0 max-[960px]:border-l-0 max-[960px]:pt-[20px] max-[960px]:border-t max-[960px]:border-t-[var(--border-subtle)]">
                <h2 className="m-0 text-[15px] font-semibold text-[var(--text-primary)] leading-[1.35]">
                  Where the User Got Stuck
                </h2>

                {blockers.length > 0 ? (
                  <ol className="list-none m-0 p-0 flex flex-col">
                    {blockers.map((blocker, idx) => (
                      <li
                        key={blocker.id}
                        className="flex items-start gap-[12px] py-[14px] border-b border-b-[var(--border-subtle)] first:pt-[2px] last:pb-0 last:border-b-0"
                      >
                        <span className="text-[13px] font-semibold text-[#b45309] tabular-nums leading-[1.5] shrink-0">
                          {idx + 1}.
                        </span>
                        <div className="flex flex-col gap-[4px]">
                          <h3 className="m-0 text-[13.5px] font-semibold text-[var(--text-primary)] leading-[1.45]">
                            {blocker.title}
                          </h3>
                          <p className="m-0 text-[13px] text-[var(--text-secondary)] leading-[1.6]">
                            {blocker.detail}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="m-0 text-[13.5px] text-[var(--text-secondary)] leading-[1.65]">
                    Reviewing partner alignment and commercial sequencing with
                    the Growth Coach.
                  </p>
                )}
              </div>
            </div>

            {/* 3. Agents Used & Outputs Delivered */}
            <section className="py-[32px] border-b border-b-[var(--border-subtle)]">
              <div className="mb-[20px]">
                <h2 className="m-0 text-[15px] font-semibold text-[var(--text-primary)] leading-[1.35]">
                  Agents Used &amp; Outputs Delivered
                </h2>
              </div>

              <div className="flex flex-col">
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
                  <div
                    key={item.id}
                    className="grid grid-cols-[240px_minmax(0,1fr)] gap-[48px] py-[20px] border-b border-b-[var(--border-subtle)] first:pt-[4px] last:pb-0 last:border-b-0 max-[960px]:grid-cols-1 max-[960px]:gap-[14px]"
                  >
                    <div className="flex items-start gap-[12px]">
                      <span className="w-[32px] h-[32px] rounded-full bg-[#eef3fa] text-[#061b41] text-[11px] font-bold inline-flex items-center justify-center shrink-0 mt-[1px]">
                        {getInitials(item.agentName)}
                      </span>
                      <div className="flex flex-col gap-[3px] min-w-0">
                        <div className="text-[14px] font-semibold text-[var(--text-primary)] leading-[1.35]">
                          {item.agentName}
                        </div>
                        <div className="text-[12px] text-[var(--text-muted)]">
                          {item.tokensUsed} · {item.ranAt}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col gap-[12px]">
                      <div className="grid grid-cols-[126px_minmax(0,1fr)] gap-[20px] items-baseline max-[640px]:grid-cols-1 max-[640px]:gap-[4px]">
                        <span className="text-[12.5px] font-medium text-[var(--text-muted)]">
                          Output Received
                        </span>
                        <span className="text-[13.5px] text-[var(--text-primary)] font-medium leading-[1.6]">
                          {item.outputDelivered}
                        </span>
                      </div>

                      <div className="grid grid-cols-[126px_minmax(0,1fr)] gap-[20px] items-baseline pl-[12px] border-l-2 border-l-[#cbd5e1] max-[640px]:grid-cols-1 max-[640px]:gap-[4px]">
                        <span className="text-[12.5px] font-medium text-[var(--text-muted)]">
                          Where it Stopped
                        </span>
                        <span className="text-[13.5px] text-[var(--text-secondary)] leading-[1.6]">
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
              <section className="py-[32px] border-b border-b-[var(--border-subtle)]">
                <div className="flex flex-wrap items-baseline justify-between gap-x-[24px] gap-y-[10px] mb-[20px]">
                  <div className="flex flex-wrap items-center gap-x-[10px] gap-y-[8px]">
                    <h2 className="m-0 text-[15px] font-semibold text-[var(--text-primary)] leading-[1.35]">
                      Case Study
                    </h2>
                    <span
                      className="w-[4px] h-[4px] rounded-full bg-[var(--text-muted)] inline-block shrink-0"
                      aria-hidden="true"
                    />
                    <span className="text-[14.5px] font-semibold text-[var(--text-primary)]">
                      {primaryCaseStudy.title}
                    </span>
                    <span className="text-[13px] text-[var(--text-muted)]">
                      ({primaryCaseStudy.regionOrSector})
                    </span>
                  </div>
                  <span className="text-[13px] font-semibold text-[#0f766e]">
                    {primaryCaseStudy.outcomeMetric}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-[36px] max-[960px]:grid-cols-1 max-[960px]:gap-[14px]">
                  <div className="flex flex-col gap-[6px]">
                    <span className="text-[12.5px] font-semibold text-[var(--text-primary)]">
                      Problem
                    </span>
                    <p className="m-0 text-[13.5px] text-[var(--text-secondary)] leading-[1.6]">
                      {primaryCaseStudy.problem}
                    </p>
                  </div>
                  <div className="flex flex-col gap-[6px]">
                    <span className="text-[12.5px] font-semibold text-[var(--text-primary)]">
                      Coaching Approach
                    </span>
                    <p className="m-0 text-[13.5px] text-[var(--text-secondary)] leading-[1.6]">
                      {primaryCaseStudy.approach}
                    </p>
                  </div>
                  <div className="flex flex-col gap-[6px]">
                    <span className="text-[12.5px] font-semibold text-[var(--text-primary)]">
                      Result
                    </span>
                    <p className="m-0 text-[13.5px] text-[var(--text-secondary)] leading-[1.6]">
                      {primaryCaseStudy.result}
                    </p>
                  </div>
                </div>
              </section>
            )}

            {/* 5. Knowledge Packs & Session Focus */}
            <div className="grid grid-cols-2 gap-[52px] pt-[32px] max-[960px]:grid-cols-1 max-[960px]:gap-[24px]">
              <div>
                <h2 className="m-0 text-[15px] font-semibold text-[var(--text-primary)] leading-[1.35]">
                  Knowledge Packs
                </h2>
                <div className="mt-[16px] flex flex-col">
                  {knowledgePacks.slice(0, 3).map((pack) => (
                    <div
                      key={pack.id}
                      className="flex items-center gap-[12px] py-[12px] border-b border-b-[var(--border-subtle)] first:pt-0 last:pb-0 last:border-b-0"
                    >
                      <PdfFileIcon />
                      <div className="flex flex-col gap-[2px] min-w-0">
                        <div className="text-[13.5px] font-medium text-[var(--text-primary)]">
                          {pack.title}
                        </div>
                        <div className="text-[12px] text-[var(--text-muted)]">
                          {pack.pages} pages
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pl-[40px] border-l border-l-[var(--border-subtle)] max-[960px]:pl-0 max-[960px]:border-l-0 max-[960px]:pt-[20px] max-[960px]:border-t max-[960px]:border-t-[var(--border-subtle)]">
                <h2 className="m-0 text-[15px] font-semibold text-[var(--text-primary)] leading-[1.35]">
                  Session Focus
                </h2>
                <ol className="list-none mt-[16px] mx-0 mb-0 p-0 flex flex-col">
                  {(coachFocus.length > 0
                    ? coachFocus
                    : [
                        `Confirm ${selectedMessage.senderName}'s priority decision criteria and timeline.`,
                        'Resolve trade-offs left open by agent research outputs.',
                        'Agree on immediate next steps inside the project workspace.',
                      ]
                  ).map((point, index) => (
                    <li
                      key={point}
                      className="flex items-start gap-[10px] py-[12px] border-b border-b-[var(--border-subtle)] text-[13.5px] text-[var(--text-secondary)] leading-[1.6] first:pt-0 last:pb-0 last:border-b-0"
                    >
                      <span className="font-semibold text-[var(--text-primary)] tabular-nums shrink-0">
                        {index + 1}.
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            <footer className="mt-[32px] pt-[24px] border-t border-t-[var(--border-subtle)] flex items-center justify-between gap-[16px]">
              <button
                type="button"
                className="inline-flex items-center justify-center gap-[6px] min-h-[36px] py-[8px] px-[14px] rounded-[var(--radius-md)] text-[13px] font-medium leading-none cursor-pointer border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)] whitespace-nowrap"
                onClick={() => setSelectedMessageId(null)}
              >
                Back to Requests
              </button>

              <button
                type="button"
                className="inline-flex items-center justify-center gap-[6px] min-h-[36px] h-[38px] px-[18px] rounded-[var(--radius-md)] text-[13px] font-semibold tracking-[-0.005em] leading-none cursor-pointer border border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--navy-foreground)] whitespace-nowrap hover:bg-[var(--accent-primary-hover)] hover:border-[var(--accent-primary-hover)]"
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
        className="bg-white border border-[#e1eaf5] rounded-[14px] py-[10px] pr-[12px] pl-[14px] flex items-center gap-[10px] shadow-[0_4px_16px_rgba(15,23,42,0.04)]"
        onSubmit={handleComposerSubmit}
      >
        <div ref={plusMenuRef} className="relative shrink-0">
          <button
            type="button"
            className="w-[28px] h-[28px] rounded-full border-0 bg-[#eef4fb] text-[#3b82f6] inline-flex items-center justify-center cursor-pointer shrink-0 transition-colors duration-140 hover:bg-[#ddeafa]"
            onClick={() => setPromptsOpen((prev) => !prev)}
            aria-label="Insert suggested prompt"
            aria-expanded={promptsOpen}
            title="Suggested prompts"
          >
            <Plus size={15} strokeWidth={2} />
          </button>

          {promptsOpen && (
            <div className="absolute left-0 bottom-[calc(100%+10px)] w-[min(360px,72vw)] p-[8px] rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-white shadow-[var(--shadow-popover)] flex flex-col gap-[4px] z-[20]">
              <div className="flex items-center gap-[6px] pt-[4px] px-[8px] pb-[6px] text-[11.5px] font-semibold text-[var(--text-muted)]">
                <Sparkles size={13} strokeWidth={1.75} />
                <span>Try one of these</span>
              </div>
              {suggestedPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  className="w-full py-[7px] px-[10px] border-0 rounded-[var(--radius-sm)] bg-transparent text-[var(--brand)] text-[12.5px] font-medium text-left leading-[1.4] cursor-pointer transition-colors duration-150 hover:bg-[var(--bg-sky-active)]"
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
          className="flex-1 min-w-0 border-0 outline-none bg-transparent text-[13.5px] text-[#0f172a] resize-none leading-[1.45] py-[4px] px-0 font-[inherit] placeholder:text-[#94a3b8]"
          aria-label="Ask a question"
        />

        <div className="inline-flex items-center gap-[8px] shrink-0">
          <button
            type="button"
            className={`w-[32px] h-[32px] rounded-full border-0 inline-flex items-center justify-center cursor-pointer transition-colors duration-150 ${
              isListening
                ? 'bg-[#eaf2ff] text-[#2f6fed]'
                : 'bg-transparent text-[#5e6d82] hover:bg-[#f1f5f9] hover:text-[#0f172a]'
            }`}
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
            className="w-[34px] h-[34px] rounded-full border-0 bg-[#0b66e4] text-white inline-flex items-center justify-center cursor-pointer shrink-0 transition-colors duration-150 disabled:bg-[#b4d2f8] disabled:cursor-default"
            aria-label="Send message"
            title="Send message"
          >
            <Send size={14} strokeWidth={2} />
          </button>
        </div>
      </form>
    );

    return (
      <div className="h-screen w-full flex flex-col overflow-hidden bg-[#061b41] font-['Inter',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif]">
        {/* Top Navy Header Bar */}
        <header className="h-[52px] shrink-0 bg-[#061b41] text-white flex items-center justify-between gap-[16px] pr-[18px] pl-[14px]">
          <div className="flex items-center gap-[24px] min-w-0">
            <div className="flex items-center gap-[10px] shrink-0">
              <FrostLogoMark />
              <span className="text-[14px] font-bold tracking-[-0.015em] text-white">
                Frost Atlas
              </span>
            </div>

            <span className="text-[13.5px] font-medium text-white/92 whitespace-nowrap overflow-hidden text-ellipsis">
              {displayedTitle}
            </span>
          </div>

          <div className="flex items-center gap-[10px] shrink-0">
            <button
              type="button"
              className={`h-[32px] px-[13px] rounded-full border text-white text-[12.5px] font-medium inline-flex items-center gap-[7px] cursor-pointer transition-colors duration-150 ${
                isDetailsOpen
                  ? 'bg-white/[0.22] border-white/[0.28]'
                  : 'bg-white/[0.14] border-white/[0.16] hover:bg-white/[0.2]'
              }`}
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
              className="w-[30px] h-[30px] rounded-[8px] border-0 bg-transparent text-white/84 inline-flex items-center justify-center cursor-pointer transition-colors duration-150 hover:bg-white/[0.12] hover:text-white"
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
              className="w-[30px] h-[30px] rounded-[8px] border-0 bg-transparent text-white/84 inline-flex items-center justify-center cursor-pointer transition-colors duration-150 hover:bg-white/[0.12] hover:text-white"
              aria-label="Project controls"
              title="Project Details"
              onClick={() => {
                setRightPanelTab('people');
                setIsDetailsOpen(true);
              }}
            >
              <SlidersHorizontal size={15} strokeWidth={1.75} />
            </button>

            <div className="h-[32px] px-[13px] rounded-full bg-[#0c2c66] border border-white/[0.14] inline-flex items-center gap-[7px] text-[12.5px] text-white">
              <span
                className="w-[14px] h-[5px] rounded-full bg-[#56b6ff] inline-block shrink-0"
                aria-hidden="true"
              />
              <span className="font-bold text-white tabular-nums">
                {tokenDisplay}
              </span>
              <span className="font-normal text-white/[0.72]">tokens</span>
            </div>
          </div>
        </header>

        {/* Main 4-Column Body */}
        <div className="flex-1 min-h-0 flex overflow-hidden bg-[#061b41]">
          {/* 1. Far-left Hub Rail */}
          <aside
            className="w-[56px] shrink-0 bg-[#061b41] flex flex-col items-center justify-between py-[14px] max-md:hidden"
            aria-label="Workspace hubs"
          >
            <div className="flex flex-col items-center gap-[12px]">
              {HUB_ITEMS.map((hub) => {
                const isActive = activeHubId === hub.id;
                return (
                  <button
                    key={hub.id}
                    type="button"
                    className={`w-[38px] h-[38px] rounded-full border-[1.5px] text-[11.5px] font-bold tracking-[-0.01em] inline-flex items-center justify-center cursor-pointer transition-all duration-150 ${
                      isActive
                        ? 'bg-white text-[#061b41] border-white shadow-[0_2px_6px_rgba(0,0,0,0.24)]'
                        : 'border-white/[0.18] bg-white/[0.08] text-white/90 hover:bg-white/[0.18] hover:text-white'
                    }`}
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
                className="w-[38px] h-[38px] rounded-full border-[1.5px] border-white/[0.14] bg-white/[0.06] text-white/80 text-[11.5px] font-bold tracking-[-0.01em] inline-flex items-center justify-center cursor-pointer transition-all duration-150 hover:bg-white/[0.18] hover:text-white"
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
                className="w-[38px] h-[38px] rounded-full border-[1.5px] border-white/[0.14] bg-white/[0.06] text-white/80 text-[11.5px] font-bold tracking-[-0.01em] inline-flex items-center justify-center cursor-pointer transition-all duration-150 hover:bg-white/[0.18] hover:text-white"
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
              className="w-[34px] h-[34px] rounded-[8px] border-0 bg-transparent text-white/[0.78] inline-flex items-center justify-center cursor-pointer transition-colors duration-150 hover:bg-white/[0.14] hover:text-white"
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
          <aside
            className="w-[242px] shrink-0 bg-white rounded-tl-[14px] border-r border-[#e6ebf2] flex flex-col min-h-0 overflow-hidden max-[1024px]:w-[212px] max-md:w-[200px] max-md:rounded-tl-none"
            aria-label="Hub workspace menu"
          >
            <div className="flex-1 min-h-0 overflow-y-auto pt-[14px] px-[12px] pb-[12px]">
              <div className="mb-[12px] px-[2px]">
                <h2 className="m-0 text-[13.5px] font-bold text-[#0f172a] tracking-[-0.01em]">
                  {activeHub.label}
                </h2>
              </div>

              <div className="flex items-center gap-[6px] mb-[10px]">
                {sidebarSearchOpen ? (
                  <div className="w-full h-[34px] pr-[6px] pl-[10px] rounded-[10px] border border-[#91c0fa] bg-white flex items-center gap-[7px] animate-[sidebarSearchExpand_0.16s_ease-out] max-md:w-[185px]">
                    <Search
                      size={14}
                      strokeWidth={1.75}
                      className="text-[#64748b] shrink-0"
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
                      className="flex-1 min-w-0 border-0 outline-none bg-transparent text-[#0f172a] text-[12.5px] placeholder:text-[#8492a6]"
                    />
                    <button
                      type="button"
                      className="w-[24px] h-[24px] p-0 border-0 rounded-[6px] bg-transparent text-[#64748b] inline-flex items-center justify-center shrink-0 cursor-pointer transition-colors duration-150 hover:bg-[#f1f5f9] hover:text-[#0f172a]"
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
                      className="flex-1 min-w-0 h-[34px] px-[10px] rounded-[8px] border border-[#d5e2f4] bg-white text-[#0b66e4] text-[12px] font-medium inline-flex items-center gap-[7px] cursor-pointer whitespace-nowrap overflow-hidden text-ellipsis transition-colors duration-150 hover:bg-[#f4f9ff] hover:border-[#a9c7f5]"
                      onClick={() => composerInputRef.current?.focus()}
                    >
                      <span
                        className="text-[#0b66e4] inline-flex items-center justify-center shrink-0"
                        aria-hidden="true"
                      >
                        <Mic size={12} strokeWidth={2.2} />
                      </span>
                      <span>Ask about project</span>
                    </button>

                    <button
                      type="button"
                      className="w-[34px] h-[34px] shrink-0 rounded-[8px] border border-[#e2e8f0] bg-white text-[#475569] inline-flex items-center justify-center cursor-pointer transition-colors duration-150 hover:bg-[#f8fafc] hover:text-[#0f172a]"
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
                className="w-full h-[36px] rounded-[8px] border-0 bg-[#071e46] text-white text-[12.5px] font-semibold inline-flex items-center justify-center gap-[7px] cursor-pointer mb-[14px] transition-colors duration-150 hover:bg-[#0c2b61]"
                onClick={() => {
                  setActiveLeftNav('home');
                  onNewChat?.();
                  composerInputRef.current?.focus();
                }}
              >
                <SquarePen size={14} strokeWidth={1.85} />
                <span>New chat</span>
              </button>

              <nav
                className="flex flex-col gap-[2px] mb-[12px]"
                aria-label="Workspace tools"
              >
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
                ).map((item) => {
                  const isActive = activeLeftNav === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      className={`w-full h-[32px] px-[8px] border-0 rounded-[7px] text-[12.5px] flex items-center gap-[10px] text-left cursor-pointer transition-colors duration-140 ${
                        isActive
                          ? 'bg-[#eef5ff] text-[#0b66e4] font-semibold'
                          : 'bg-transparent text-[#334155] font-medium hover:bg-[#f4f7fb] hover:text-[#0f172a]'
                      }`}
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
                      <span
                        className={`inline-flex items-center justify-center shrink-0 ${
                          isActive ? 'text-[#0b66e4]' : 'text-[#94a3b8]'
                        }`}
                      >
                        {item.icon}
                      </span>
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>

              {/* Chats List */}
              <div className="mt-[8px] pt-[6px]">
                <div className="flex items-center justify-between py-[4px] px-[6px] mb-[4px]">
                  <button
                    type="button"
                    className="inline-flex items-center gap-[6px] border-0 bg-transparent p-0 text-[12px] font-medium text-[#64748b] cursor-pointer"
                    onClick={() => setChatsExpanded((prev) => !prev)}
                  >
                    <ChevronDown
                      size={13}
                      strokeWidth={1.9}
                      className={`text-[#94a3b8] transition-transform duration-150 ${
                        chatsExpanded ? '' : '-rotate-90'
                      }`}
                    />
                    <span>Chats</span>
                  </button>
                  <button
                    type="button"
                    className="w-[22px] h-[22px] border-0 rounded-[6px] bg-transparent text-[#64748b] inline-flex items-center justify-center cursor-pointer hover:bg-[#f1f5f9] hover:text-[#0f172a]"
                    onClick={() => onNewChat?.()}
                    aria-label="New chat"
                    title="New chat"
                  >
                    <Plus size={14} strokeWidth={1.85} />
                  </button>
                </div>

                {chatsExpanded && (
                  <div className="flex flex-col gap-[2px]">
                    {visibleChats.map((chat) => {
                      const isActive = chat.id === selectedMessage.id;
                      const chatLabel =
                        customTitlesById[chat.id] ?? chat.projectTitle;
                      return (
                        <button
                          key={chat.id}
                          type="button"
                          className={`w-full border-0 rounded-[7px] py-[7px] px-[9px] text-[12.5px] text-left cursor-pointer whitespace-nowrap overflow-hidden text-ellipsis transition-colors duration-140 ${
                            isActive
                              ? 'bg-[#eef5ff] text-[#0b66e4] font-semibold'
                              : 'bg-transparent font-normal text-[#334155] hover:bg-[#f4f7fb] hover:text-[#0f172a]'
                          }`}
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
                        className="border-0 bg-transparent py-[6px] px-[9px] text-[12px] font-medium text-[#64748b] text-left cursor-pointer hover:text-[#0f172a]"
                        onClick={() => setShowAllChats((prev) => !prev)}
                      >
                        {showAllChats ? 'Show fewer' : 'Show more'}
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Growth Coaches Section */}
              <div className="mt-[8px] pt-[6px]">
                <div className="flex items-center justify-between py-[4px] px-[6px] mb-[4px]">
                  <button
                    type="button"
                    className="inline-flex items-center gap-[6px] border-0 bg-transparent p-0 text-[12px] font-medium text-[#64748b] cursor-pointer"
                    onClick={() => setCoachesExpanded((prev) => !prev)}
                  >
                    <ChevronDown
                      size={13}
                      strokeWidth={1.9}
                      className={`text-[#94a3b8] transition-transform duration-150 ${
                        coachesExpanded ? '' : '-rotate-90'
                      }`}
                    />
                    <span>Growth coaches</span>
                  </button>
                </div>

                {coachesExpanded && (
                  <div className="flex items-center gap-[9px] py-[6px] px-[8px] rounded-[7px] cursor-pointer transition-colors duration-140 hover:bg-[#f4f7fb]">
                    <span className="relative w-[22px] h-[22px] rounded-full bg-[#0891b2] text-white text-[9px] font-bold inline-flex items-center justify-center shrink-0">
                      SJ
                      <span
                        className="absolute -right-[1px] -bottom-[1px] w-[7px] h-[7px] rounded-full bg-[#22c55e] border-[1.5px] border-white"
                        aria-hidden="true"
                      />
                    </span>
                    <span className="text-[12.5px] font-medium text-[#334155] whitespace-nowrap overflow-hidden text-ellipsis">
                      Dr. Sarah Jenkins
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Member / Account Footer */}
            <div
              ref={accountMenuRef}
              className="relative shrink-0 flex items-center justify-between gap-[8px] py-[11px] px-[12px] border-t border-[#eef2f7] bg-white"
            >
              <div className="flex items-center gap-[10px] min-w-0">
                <span className="relative w-[32px] h-[32px] rounded-full bg-[#061b41] text-white text-[11.5px] font-bold inline-flex items-center justify-center shrink-0">
                  {getInitials(selectedMessage.senderName)}
                  <span
                    className="absolute -right-[1px] -bottom-[1px] w-[7px] h-[7px] rounded-full bg-[#22c55e] border-[1.5px] border-white"
                    aria-hidden="true"
                  />
                </span>
                <div className="flex flex-col min-w-0">
                  <span className="text-[12.5px] font-semibold text-[#0f172a] leading-[1.25] whitespace-nowrap overflow-hidden text-ellipsis">
                    {selectedMessage.senderName}
                  </span>
                  <span className="text-[11px] font-normal text-[#64748b] leading-[1.25]">
                    Member
                  </span>
                </div>
              </div>

              <button
                type="button"
                className="w-[28px] h-[28px] rounded-[7px] border-0 bg-transparent text-[#64748b] inline-flex items-center justify-center cursor-pointer shrink-0 hover:bg-[#f1f5f9] hover:text-[#0f172a]"
                onClick={() => setAccountMenuOpen((prev) => !prev)}
                aria-label="Account settings"
                title="Account & Sign out"
              >
                <Settings size={15} strokeWidth={1.75} />
              </button>

              {accountMenuOpen && (
                <div className="absolute left-[10px] right-[10px] bottom-[calc(100%+6px)] bg-white border border-[#e2e8f0] rounded-[10px] shadow-[0_12px_28px_rgba(15,23,42,0.14)] z-[30] overflow-hidden">
                  <div className="py-[10px] px-[12px] border-b border-[#f1f5f9]">
                    <div className="text-[13.5px] font-semibold text-[var(--text-primary)]">
                      {coachName}
                    </div>
                    <div className="text-[12px] text-[var(--text-muted)] whitespace-nowrap overflow-hidden text-ellipsis">
                      {coachEmail}
                    </div>
                  </div>
                  {onViewBrief && (
                    <button
                      type="button"
                      className="w-full flex items-center gap-[8px] py-[8px] px-[10px] border-0 rounded-[7px] bg-transparent text-[var(--text-secondary)] text-[13px] font-medium text-left cursor-pointer transition-colors duration-150 hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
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
                    className="w-full flex items-center gap-[8px] py-[8px] px-[10px] border-0 rounded-[7px] bg-transparent text-[var(--text-secondary)] text-[13px] font-medium text-left cursor-pointer transition-colors duration-150 hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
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
                      className="w-full flex items-center gap-[8px] py-[8px] px-[10px] border-0 rounded-[7px] bg-transparent text-[var(--text-secondary)] text-[13px] font-medium text-left cursor-pointer transition-colors duration-150 hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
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
          <main className="flex-1 min-w-0 min-h-0 flex flex-col overflow-hidden bg-[linear-gradient(180deg,#dbf2ff_0%,#eef7ff_28%,#ffffff_58%)]">
            {hasConversation ? (
              <div className="flex-1 min-h-0 flex flex-col">
                <div className="pt-[20px] px-[36px] pb-[12px] shrink-0 max-md:px-[16px]">
                  <div className="flex items-center gap-[10px] mb-[8px]">
                    {editingTitle ? (
                      <input
                        type="text"
                        autoFocus
                        className="text-[20px] font-bold tracking-[-0.025em] text-[#0f172a] bg-white/[0.92] border-[1.5px] border-[#0b66e4] rounded-[8px] py-[2px] px-[10px] w-full max-w-[540px] outline-none font-[inherit]"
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
                        <h1 className="m-0 text-[20px] font-bold tracking-[-0.025em] text-[#0f172a] leading-[1.2]">
                          {displayedTitle}
                        </h1>
                        <button
                          type="button"
                          className="w-[28px] h-[28px] border-0 rounded-[6px] bg-transparent text-[#64748b] inline-flex items-center justify-center cursor-pointer hover:bg-[#0f172a]/[0.06] hover:text-[#0f172a]"
                          onClick={() => setEditingTitle(true)}
                          aria-label="Edit project title"
                          title="Rename"
                        >
                          <Pencil size={14} strokeWidth={1.75} />
                        </button>
                      </>
                    )}
                  </div>
                  <p className="m-0 text-[12.5px] text-[#475569] leading-[1.5]">
                    {displayedSubtitle}
                  </p>
                </div>

                <div className="flex-1 min-h-0 overflow-y-auto pt-[12px] px-[36px] pb-[20px] max-md:px-[16px]">
                  <div className="max-w-[720px] mx-auto flex flex-col gap-[16px]">
                    {activeConversation.map((turn) => {
                      const isCoach = turn.senderType === 'coach';
                      const displayName = isCoach ? coachName : turn.senderName;
                      return (
                        <article
                          key={turn.id}
                          className="flex flex-col gap-[6px] py-[2px]"
                        >
                          <div className="flex items-center gap-[10px]">
                            <span
                              className={
                                isCoach
                                  ? 'w-[28px] h-[28px] rounded-full bg-[#eaf2ff] border border-[#bfd7fc] text-[#0b66e4] text-[10.5px] font-semibold tracking-[0.02em] inline-flex items-center justify-center shrink-0'
                                  : 'w-[28px] h-[28px] rounded-full bg-[var(--navy)] text-white text-[10.5px] font-semibold tracking-[0.02em] inline-flex items-center justify-center shrink-0'
                              }
                            >
                              {getInitials(displayName)}
                            </span>
                            <span className="text-[13.5px] font-semibold text-[#0f172a]">
                              {displayName}
                            </span>
                          </div>
                          <p className="m-0 pl-[38px] text-[13.5px] leading-[1.5] text-[#1e293b] whitespace-pre-wrap max-md:pl-0">
                            {turn.content}
                          </p>
                          <span className="self-end text-[11.5px] font-normal text-[#8492a6]">
                            {turn.timestamp}
                          </span>
                        </article>
                      );
                    })}
                    <div ref={messagesEndRef} />
                  </div>
                </div>

                <div className="pt-[12px] px-[36px] pb-[20px] max-w-[792px] w-full mx-auto shrink-0 max-md:px-[16px]">
                  {composerCard}
                </div>
              </div>
            ) : (
              <div className="flex-1 min-h-0 overflow-y-auto pt-[52px] px-[44px] pb-[40px] flex justify-center max-[1024px]:py-[36px] max-[1024px]:px-[24px] max-md:px-[16px]">
                <div className="w-full max-w-[720px]">
                  <div className="flex items-center gap-[10px] mb-[8px]">
                    {editingTitle ? (
                      <input
                        type="text"
                        autoFocus
                        className="text-[27px] font-bold tracking-[-0.025em] text-[#0f172a] bg-white/[0.92] border-[1.5px] border-[#0b66e4] rounded-[8px] py-[2px] px-[10px] w-full max-w-[540px] outline-none font-[inherit]"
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
                        <h1 className="m-0 text-[27px] font-bold tracking-[-0.025em] text-[#0f172a] leading-[1.2]">
                          {displayedTitle}
                        </h1>
                        <button
                          type="button"
                          className="w-[28px] h-[28px] border-0 rounded-[6px] bg-transparent text-[#64748b] inline-flex items-center justify-center cursor-pointer hover:bg-[#0f172a]/[0.06] hover:text-[#0f172a]"
                          onClick={() => setEditingTitle(true)}
                          aria-label="Edit project title"
                          title="Rename"
                        >
                          <Pencil size={14} strokeWidth={1.75} />
                        </button>
                      </>
                    )}
                  </div>
                  <p className="mt-0 mx-0 mb-[26px] text-[13.5px] text-[#475569] leading-[1.5]">
                    {displayedSubtitle}
                  </p>

                  <div className="mb-[24px]">{composerCard}</div>

                  <div className="flex flex-col items-start gap-[10px]">
                    <span className="text-[12px] font-medium text-[#64748b]">
                      Try one of these
                    </span>
                    <div className="flex flex-col items-start gap-[10px] w-full">
                      {suggestedPrompts.map((prompt) => (
                        <button
                          key={prompt}
                          type="button"
                          className="bg-white border border-[#e6ebf2] rounded-full py-[9px] px-[18px] text-[12.5px] font-normal text-[#1e293b] text-left cursor-pointer shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-colors duration-150 hover:border-[#cbd5e1] hover:bg-[#f8fbff]"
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
            <aside
              className="w-[288px] shrink-0 bg-white rounded-tr-[14px] border-l border-[#e6ebf2] flex flex-col min-h-0 overflow-hidden max-[1024px]:w-[256px] max-md:hidden"
              aria-label="Suggested panel"
            >
              <div className="flex items-center justify-between gap-[8px] py-[10px] px-[14px] border-b border-[#eef2f7] shrink-0">
                <button
                  type="button"
                  className={`inline-flex items-center gap-[6px] py-[5px] px-[10px] rounded-[8px] border text-[12.5px] font-semibold cursor-pointer ${
                    rightPanelTab === 'suggested'
                      ? 'bg-[#f3f7ff] border-[#dce7fa] text-[#0f172a]'
                      : 'border-transparent bg-transparent text-[#334155]'
                  }`}
                  onClick={() => setRightPanelTab('suggested')}
                >
                  <Sparkles size={13} strokeWidth={1.9} />
                  <span>Suggested</span>
                </button>

                <div className="flex items-center gap-[2px]">
                  <button
                    type="button"
                    className={`w-[28px] h-[28px] border-0 rounded-[7px] inline-flex items-center justify-center cursor-pointer ${
                      rightPanelTab === 'overview'
                        ? 'bg-[#eef4ff] text-[#0b66e4]'
                        : 'bg-transparent text-[#64748b] hover:bg-[#f4f7fb] hover:text-[#0f172a]'
                    }`}
                    onClick={() => setRightPanelTab('overview')}
                    title="Agents & Project Scope"
                    aria-label="Agents & Project Scope"
                  >
                    <LayoutGrid size={15} strokeWidth={1.75} />
                  </button>
                  <button
                    type="button"
                    className={`w-[28px] h-[28px] border-0 rounded-[7px] inline-flex items-center justify-center cursor-pointer ${
                      rightPanelTab === 'people'
                        ? 'bg-[#eef4ff] text-[#0b66e4]'
                        : 'bg-transparent text-[#64748b] hover:bg-[#f4f7fb] hover:text-[#0f172a]'
                    }`}
                    onClick={() => setRightPanelTab('people')}
                    title="Member & Coach Details"
                    aria-label="Member & Coach Details"
                  >
                    <User size={15} strokeWidth={1.75} />
                  </button>
                  <button
                    type="button"
                    className={`w-[28px] h-[28px] border-0 rounded-[7px] inline-flex items-center justify-center cursor-pointer ${
                      rightPanelTab === 'knowledge'
                        ? 'bg-[#eef4ff] text-[#0b66e4]'
                        : 'bg-transparent text-[#64748b] hover:bg-[#f4f7fb] hover:text-[#0f172a]'
                    }`}
                    onClick={() => setRightPanelTab('knowledge')}
                    title="Knowledge packs"
                    aria-label="Knowledge packs"
                  >
                    <Folder size={15} strokeWidth={1.75} />
                  </button>
                  <button
                    type="button"
                    className="w-[28px] h-[28px] border-0 rounded-[7px] bg-transparent text-[#64748b] inline-flex items-center justify-center cursor-pointer hover:bg-[#f4f7fb] hover:text-[#0f172a]"
                    onClick={() => setIsDetailsOpen(false)}
                    title="Collapse panel"
                    aria-label="Collapse panel"
                  >
                    <PanelRightClose size={15} strokeWidth={1.75} />
                  </button>
                </div>
              </div>

              <div className="flex-1 min-h-0 overflow-y-auto pt-[14px] px-[16px] pb-[20px]">
                {rightPanelTab === 'suggested' && (
                  <div className="flex flex-col gap-[20px]">
                    {/* Agents */}
                    <div className="flex flex-col gap-[12px]">
                      <span className="text-[11.5px] font-medium text-[#64748b]">
                        Agents
                      </span>

                      <button
                        type="button"
                        className="flex items-start gap-[10px] cursor-pointer p-[5px] -m-[5px] rounded-[8px] border-0 bg-transparent text-left transition-colors duration-140 hover:bg-[#f8fafc]"
                        onClick={() =>
                          handleSendMessage(
                            `Run Market Insights analysis for ${displayedTitle}.`,
                          )
                        }
                      >
                        <MarketInsightsPixelIcon />
                        <div className="flex-1 min-w-0 flex flex-col gap-[2px]">
                          <div className="text-[12.5px] font-semibold text-[#0f172a] leading-[1.35]">
                            Market Insights
                          </div>
                          <div className="text-[11.5px] font-normal text-[#64748b] leading-[1.4]">
                            Quick, sourced answers about any market you follow.
                          </div>
                        </div>
                      </button>

                      <button
                        type="button"
                        className="flex items-start gap-[10px] cursor-pointer p-[5px] -m-[5px] rounded-[8px] border-0 bg-transparent text-left transition-colors duration-140 hover:bg-[#f8fafc]"
                        onClick={() =>
                          handleSendMessage(
                            `Configure a custom workflow in ZEOS AI Builder for ${displayedTitle}.`,
                          )
                        }
                      >
                        <ZeosBuilderPixelIcon />
                        <div className="flex-1 min-w-0 flex flex-col gap-[2px]">
                          <div className="text-[12.5px] font-semibold text-[#0f172a] leading-[1.35]">
                            ZEOS AI Builder
                          </div>
                          <div className="text-[11.5px] font-normal text-[#64748b] leading-[1.4]">
                            Build your own agents and apps without writing code.
                          </div>
                        </div>
                      </button>
                    </div>

                    {/* Featured App Card */}
                    <div className="relative bg-white border border-[#e6ebf2] rounded-[12px] pt-[14px] px-[14px] pb-[12px] mt-[2px] shadow-[0_2px_8px_rgba(15,23,42,0.03)]">
                      <span className="absolute -top-[9px] right-[12px] bg-[#0077d4] text-white text-[10px] font-bold py-[2px] px-[8px] rounded-full leading-[1.3]">
                        App
                      </span>
                      <div className="text-[12.5px] font-bold text-[#0f172a] mb-[5px]">
                        Revenue Leakage Analyser
                      </div>
                      <p className="mt-0 mx-0 mb-[9px] text-[11.5px] text-[#64748b] leading-[1.45]">
                        Build an app that catches discounts above the agreed
                        rate before orders go out.
                      </p>
                      <button
                        type="button"
                        className="border-0 bg-transparent p-0 text-[12px] font-semibold text-[#0b66e4] cursor-pointer hover:underline"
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
                    <div className="flex flex-col gap-[12px]">
                      <span className="text-[11.5px] font-medium text-[#64748b]">
                        Growth coaches
                      </span>

                      {SUGGESTED_COACHES.map((coach) => (
                        <button
                          key={coach.id}
                          type="button"
                          className="flex items-start gap-[10px] border-0 bg-transparent p-0 text-left cursor-pointer"
                          onClick={() =>
                            handleSendMessage(
                              `Prepare a briefing note to share with ${coach.name}.`,
                            )
                          }
                        >
                          <span className="relative w-[28px] h-[28px] rounded-full bg-[#0891b2] text-white text-[10px] font-bold inline-flex items-center justify-center shrink-0 mt-[1px]">
                            {coach.initials}
                          </span>
                          <div className="flex-1 min-w-0 flex flex-col gap-[2px]">
                            <div className="text-[12.5px] font-semibold text-[#0f172a] leading-[1.35]">
                              {coach.name}
                            </div>
                            <div className="text-[11.5px] font-normal text-[#64748b] leading-[1.4]">
                              {coach.subtitle}
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>

                    {/* Knowledge packs */}
                    <div className="flex flex-col gap-[12px]">
                      <span className="text-[11.5px] font-medium text-[#64748b]">
                        Knowledge packs
                      </span>

                      <div className="flex flex-col gap-[10px]">
                        {knowledgePacks.slice(0, 2).map((pack) => (
                          <button
                            key={pack.id}
                            type="button"
                            className="flex items-start gap-[10px] cursor-pointer p-[7px] rounded-[10px] border border-[#eef2f7] bg-[#fafcff] text-left transition-colors duration-140 hover:border-[#d6e2f5] hover:bg-[#f4f8ff]"
                            onClick={() =>
                              handleSendMessage(
                                `Summarize key takeaways from ${pack.title}.`,
                              )
                            }
                          >
                            <KnowledgePackMiniThumb />
                            <div className="flex-1 min-w-0 flex flex-col gap-[2px]">
                              <div className="text-[12.5px] font-semibold text-[#0f172a] leading-[1.35]">
                                {pack.title}
                              </div>
                              <div className="text-[11.5px] font-normal text-[#64748b] leading-[1.4]">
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
                  <div className="flex flex-col gap-[20px]">
                    <div className="flex flex-col gap-[7px]">
                      <span className="text-[11.5px] font-semibold tracking-[0.02em] text-[#64748b]">
                        Project Scope
                      </span>
                      <div className="py-[12px] px-[14px] rounded-[12px] border-0 bg-[#f8fafd] flex flex-col gap-[6px]">
                        <h3 className="m-0 text-[13px] font-semibold leading-[1.4] text-[#0f172a]">
                          {selectedMessage.contextPack}
                        </h3>
                        <p className="m-0 text-[13px] leading-[1.55] text-[#334155]">
                          {selectedMessage.projectSummary}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col gap-[7px]">
                      <span className="text-[11.5px] font-semibold tracking-[0.02em] text-[#64748b]">
                        Coach Request Note
                      </span>
                      <div className="py-[12px] px-[14px] rounded-[12px] border-0 bg-[#f4f8ff]">
                        <p className="m-0 text-[13px] leading-[1.55] text-[#334155]">
                          {selectedMessage.message}
                        </p>
                      </div>
                    </div>

                    {onViewBrief && (
                      <button
                        type="button"
                        className="w-full mt-[4px] inline-flex items-center justify-center gap-[6px] min-h-[36px] py-[8px] px-[14px] rounded-[var(--radius-md)] text-[13px] font-medium leading-none cursor-pointer border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)] whitespace-nowrap"
                        onClick={onViewBrief}
                      >
                        <BookOpen size={14} strokeWidth={1.75} />
                        <span>Open Case Study Brief</span>
                      </button>
                    )}
                  </div>
                )}

                {rightPanelTab === 'people' && (
                  <div className="flex flex-col gap-[20px]">
                    <div className="p-[14px] rounded-[12px] border-0 bg-[#f8fafd] flex flex-col gap-[12px]">
                      <div className="flex items-center justify-between gap-[10px]">
                        <div className="flex items-center gap-[10px] min-w-0">
                          <span className="w-[24px] h-[24px] rounded-full bg-[#061b41] text-white text-[9.5px] font-bold inline-flex items-center justify-center shrink-0">
                            {getInitials(selectedMessage.senderName)}
                          </span>
                          <div className="flex flex-col gap-[1px] min-w-0">
                            <span className="text-[11px] font-medium text-[#64748b] leading-[1.2]">
                              User
                            </span>
                            <span className="text-[13.5px] font-semibold text-[#0f172a] leading-[1.3] whitespace-nowrap overflow-hidden text-ellipsis">
                              {selectedMessage.senderName}
                            </span>
                          </div>
                        </div>
                        <span className="inline-flex items-center gap-[4px] py-[4px] px-[8px] rounded-full bg-[#f1f5f9] text-[#475569] text-[11px] font-medium whitespace-nowrap shrink-0">
                          <Clock size={11} strokeWidth={2} />
                          <span>{selectedMessage.sentAt}</span>
                        </span>
                      </div>

                      <div className="h-px bg-[#eef2f7]" />

                      <div className="flex flex-col gap-[10px]">
                        <div className="flex items-start gap-[9px]">
                          <Mail
                            size={14}
                            strokeWidth={1.75}
                            className="mt-[2px] text-[#64748b] shrink-0"
                          />
                          <div className="flex flex-col gap-[2px] min-w-0">
                            <span className="text-[11px] font-medium text-[#64748b] leading-[1.2]">
                              Email
                            </span>
                            <span className="text-[12.5px] font-medium text-[var(--text-primary)] whitespace-normal overflow-visible [text-overflow:clip]">
                              {selectedMessage.senderEmail}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-start gap-[9px]">
                          <Building2
                            size={14}
                            strokeWidth={1.75}
                            className="mt-[2px] text-[#64748b] shrink-0"
                          />
                          <div className="flex flex-col gap-[2px] min-w-0">
                            <span className="text-[11px] font-medium text-[#64748b] leading-[1.2]">
                              Organization
                            </span>
                            <span className="text-[12.5px] font-medium text-[var(--text-primary)] whitespace-nowrap overflow-hidden text-ellipsis">
                              {selectedMessage.organization}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col gap-[12px]">
                      <span className="text-[11.5px] font-medium text-[#64748b]">
                        Growth coaches
                      </span>
                      {SUGGESTED_COACHES.map((coach) => (
                        <div
                          key={coach.id}
                          className="flex items-start gap-[10px]"
                        >
                          <span className="relative w-[28px] h-[28px] rounded-full bg-[#0891b2] text-white text-[10px] font-bold inline-flex items-center justify-center shrink-0 mt-[1px]">
                            {coach.initials}
                          </span>
                          <div className="flex-1 min-w-0 flex flex-col gap-[2px]">
                            <div className="text-[12.5px] font-semibold text-[#0f172a] leading-[1.35]">
                              {coach.name}
                            </div>
                            <div className="text-[11.5px] font-normal text-[#64748b] leading-[1.4]">
                              {coach.subtitle}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {rightPanelTab === 'knowledge' && (
                  <div className="flex flex-col gap-[20px]">
                    <div className="flex flex-col gap-[7px]">
                      <span className="text-[11.5px] font-semibold tracking-[0.02em] text-[#64748b]">
                        Knowledge packs
                      </span>
                      <div className="rounded-[12px] border-0 bg-[#f8fafd] overflow-hidden">
                        {knowledgePacks.map((pack) => (
                          <div
                            key={pack.id}
                            className="flex items-start gap-[11px] py-[11px] px-[13px] border-b border-[#eef2f7] last:border-b-0"
                          >
                            <PdfFileIcon />
                            <div className="flex flex-col gap-[3px] min-w-0 flex-1">
                              <span className="text-[12.5px] font-semibold text-[#0f172a] leading-[1.35]">
                                {pack.title}
                              </span>
                              <span className="text-[12px] text-[#64748b] leading-[1.4]">
                                {pack.description}
                              </span>
                              <span className="mt-[2px] text-[11.5px] font-medium tabular-nums text-[#475569]">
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
      <div className="flex items-center justify-between gap-x-[20px] gap-y-[12px] min-h-[32px] mb-4 flex-wrap">
        <div>
          <h1 className="m-0 text-[20px] font-semibold tracking-[-0.025em] text-[var(--text-primary)] leading-[1.25]">
            Requests
          </h1>
        </div>

        <div className="flex items-center justify-end gap-[8px] flex-wrap ml-auto max-md:w-full max-md:justify-start max-md:ml-0">
          <div className="w-[268px] shrink-0 max-md:w-full">
            <SearchInput
              id="coach-requests-search"
              variant="header"
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search by sender, project, or message..."
            />
          </div>
        </div>
      </div>

      {visibleMessages.length === 0 ? (
        <div className="bg-[var(--bg-surface)] border-0 rounded-[var(--radius-lg)] shadow-[var(--shadow-card)] py-[48px] px-[24px] text-center text-[var(--text-muted)] text-[13.5px]">
          No matching messages found.
        </div>
      ) : (
        <div className="flex flex-col gap-[12px]">
          {visibleMessages.map((item) => (
            <button
              key={item.id}
              type="button"
              className="flex flex-col no-underline text-inherit rounded-[14px] border-0 bg-white shadow-[0_2px_10px_-6px_rgba(15,23,42,0.08),0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden transition-all duration-150 hover:bg-[#fbfdff] hover:shadow-[0_8px_22px_-10px_rgba(37,99,235,0.16),0_2px_6px_-2px_rgba(15,23,42,0.04)] w-full p-0 text-left cursor-pointer"
              onClick={() => {
                setSelectedMessageId(item.id);
                setIsDetailsOpen(true);
              }}
            >
              <div className="w-full py-[16px] px-[20px] flex items-center justify-between gap-[24px] max-md:flex-col max-md:items-stretch max-md:gap-[12px]">
                <div className="flex-1 min-w-0 flex flex-col gap-[6px]">
                  <div className="flex items-center gap-[11px] min-w-0">
                    <span className="w-[24px] h-[24px] rounded-full bg-[#061b41] text-white text-[9.5px] font-bold inline-flex items-center justify-center shrink-0">
                      {getInitials(item.senderName)}
                    </span>
                    <div className="flex items-center flex-wrap gap-[8px] min-w-0">
                      <span className="text-[14px] font-semibold text-[#0f172a] tracking-[-0.01em]">
                        {item.senderName}
                      </span>
                      <span className="inline-flex items-center gap-[4px] py-[3px] px-[8px] rounded-full bg-[#f1f5f9] text-[#475569] text-[11.5px] font-medium whitespace-nowrap">
                        <Clock size={11} strokeWidth={2} />
                        <span>{item.sentAt}</span>
                      </span>
                    </div>
                  </div>

                  <div className="inline-flex items-center gap-[6px] pl-[45px] text-[13px] font-semibold text-[#0b66e4] leading-[1.4] max-md:pl-0 [&_svg]:shrink-0">
                    <Folder size={13} strokeWidth={2} />
                    <span>{item.projectTitle}</span>
                  </div>

                  <p className="m-0 pl-[45px] text-[13.5px] text-[#334155] leading-[1.55] max-md:pl-0">
                    {item.message}
                  </p>
                </div>

                <span className="inline-flex items-center gap-[5px] py-[7px] px-[13px] rounded-full border border-[#dbe7fb] bg-[#f4f8ff] text-[#0b66e4] text-[12.5px] font-semibold whitespace-nowrap shrink-0 max-md:self-end">
                  <span>View details</span>
                  <ChevronRight size={14} strokeWidth={2} />
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
