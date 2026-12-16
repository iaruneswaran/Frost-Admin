import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import {
  ArrowLeft,
  Bell,
  BookOpen,
  Building2,
  Cable,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  Code2,
  Folder,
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
} from '../types';
import { AgentAvatar } from './AgentAvatar';
import { Corporate360ReportCard } from './Corporate360ReportCard';
import { Corporate360Part2Card, Corporate360Part3Card } from './Corporate360Parts';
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

const SIDEBAR_AGENTS = [
  { id: 'sa-competitor', name: 'Competitor Analysis', variant: 0 },
  { id: 'sa-compliance', name: 'Compliance Monitor', variant: 1 },
  { id: 'sa-corporate', name: 'Company 360', variant: 2 },
  { id: 'sa-swot', name: 'SWOT Analysis', variant: 5 },
  { id: 'sa-market', name: 'Market Entry Analyst', variant: 0 },
  { id: 'sa-distribution', name: 'Distribution Planner', variant: 1 },
  { id: 'sa-financial', name: 'Financial Modeler', variant: 2 },
  { id: 'sa-customer', name: 'Customer Discovery', variant: 3 },
  { id: 'sa-executive', name: 'Executive Brief Writer', variant: 4 },
  { id: 'sa-policy', name: 'EV Policy Tracker', variant: 5 },
  { id: 'sa-channel', name: 'Channel Strategist', variant: 1 },
  { id: 'sa-supply', name: 'Supply Chain Monitor', variant: 0 },
] as const;

function NavHomeFilledIcon({ active = false }: { active?: boolean }) {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
      className={active ? 'text-[#0b66e4]' : 'text-[#9aa5b4]'}
    >
      <path d="M9.36 2.74a1 1 0 0 1 1.28 0l6.25 5.2a1 1 0 0 1 .36.77V16a1.5 1.5 0 0 1-1.5 1.5H12.5a.75.75 0 0 1-.75-.75v-4.25h-3.5v4.25a.75.75 0 0 1-.75.75H4.25A1.5 1.5 0 0 1 2.75 16V8.71a1 1 0 0 1 .36-.77l6.25-5.2Z" />
    </svg>
  );
}

function NavGridFilledIcon({ active = false }: { active?: boolean }) {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
      className={active ? 'text-[#0b66e4]' : 'text-[#9aa5b4]'}
    >
      <rect x="3" y="3" width="6" height="6" rx="1.4" />
      <rect x="11" y="3" width="6" height="6" rx="1.4" />
      <rect x="3" y="11" width="6" height="6" rx="1.4" />
      <rect x="11" y="11" width="6" height="6" rx="1.4" />
    </svg>
  );
}

function NavBookmarkFilledIcon({ active = false }: { active?: boolean }) {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
      className={active ? 'text-[#0b66e4]' : 'text-[#9aa5b4]'}
    >
      <path d="M5.5 2.75A1.75 1.75 0 0 0 3.75 4.5v12.19a.55.55 0 0 0 .88.44L10 13.06l5.37 4.07a.55.55 0 0 0 .88-.44V4.5A1.75 1.75 0 0 0 14.5 2.75h-9Z" />
    </svg>
  );
}

function NavLibraryFilledIcon({ active = false }: { active?: boolean }) {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
      className={active ? 'text-[#0b66e4]' : 'text-[#9aa5b4]'}
    >
      <path d="M3 4.5A1.5 1.5 0 0 1 4.5 3h3.25c.86 0 1.65.42 2.13 1.12l.12.18.12-.18A2.57 2.57 0 0 1 12.25 3h3.25A1.5 1.5 0 0 1 17 4.5v10.25a1.25 1.25 0 0 1-1.25 1.25h-3.6c-.77 0-1.48.36-1.95.97a.25.25 0 0 1-.4 0 2.45 2.45 0 0 0-1.95-.97h-3.6A1.25 1.25 0 0 1 3 14.75V4.5Z" />
    </svg>
  );
}

function NavFolderFilledIcon({ active = false }: { active?: boolean }) {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
      className={active ? 'text-[#0b66e4]' : 'text-[#9aa5b4]'}
    >
      <path d="M2.75 5A1.75 1.75 0 0 1 4.5 3.25h3.12c.46 0 .9.18 1.23.51l1.14 1.14c.14.14.33.22.53.22H15.5A1.75 1.75 0 0 1 17.25 6.87v8.13A1.75 1.75 0 0 1 15.5 16.75h-11A1.75 1.75 0 0 1 2.75 15V5Z" />
    </svg>
  );
}

type RightPanelAgentIconKind =
  | 'insights'
  | 'zeos'
  | 'chart'
  | 'growth'
  | 'certified'
  | 'competitor'
  | 'sizing'
  | 'radar';

const RIGHT_PANEL_AGENTS: Array<{
  id: string;
  name: string;
  description: string;
  icon: RightPanelAgentIconKind;
  completed?: boolean;
}> = [
  {
    id: 'rpa-zeos',
    name: 'ZEOS AI Builder',
    description: 'Build your own agents and apps without writing code.',
    icon: 'zeos',
  },
  {
    id: 'rpa-insights',
    name: 'Market Insights',
    description: 'Quick, sourced answers about any market you follow.',
    icon: 'insights',
  },
  {
    id: 'rpa-chart',
    name: 'Chart Studio',
    description: 'Turn figures from any answer into charts you can share.',
    icon: 'chart',
  },
  {
    id: 'rpa-growth',
    name: 'Growth Opportunity',
    description: 'Agents and a Frost growth coach research your company and write a...',
    icon: 'growth',
  },
  {
    id: 'rpa-certified',
    name: 'Get Frost Certified',
    description: 'One-to-one sessions with a senior Frost growth coach.',
    icon: 'certified',
  },
  {
    id: 'rpa-competitor',
    name: 'Competitor Analysis',
    description: 'Compare rivals, positioning and recent market moves.',
    icon: 'competitor',
    completed: true,
  },
  {
    id: 'rpa-sizing',
    name: 'Market Sizing',
    description: 'Estimate market size and growth by region and segment.',
    icon: 'sizing',
  },
  {
    id: 'rpa-radar',
    name: 'Technology Radar',
    description: 'Spot emerging technologies and how mature they are.',
    icon: 'radar',
  },
];

type KnowledgePackThumbKind =
  | 'map'
  | 'robot'
  | 'charging'
  | 'twowheeler'
  | 'policy'
  | 'battery'
  | 'podium';

interface CatalogKnowledgePack {
  id: string;
  title: string;
  description: string;
  pages: number;
  thumb: KnowledgePackThumbKind;
}

const DEFAULT_KNOWLEDGE_PACKS: CatalogKnowledgePack[] = [
  {
    id: 'pack-sa-ev-full',
    title: 'South Asia EV Market Outlook 2030',
    description: 'Sets out demand by country and vehicle segment, so you can...',
    pages: 91,
    thumb: 'map',
  },
  {
    id: 'pack-autonomous-logistics',
    title: 'Autonomous Last-Mile Logistics',
    description:
      'Delivery robots, L4 vans and the regulatory milestones by market.',
    pages: 48,
    thumb: 'robot',
  },
  {
    id: 'pack-ev-charging-europe',
    title: 'EV Charging Networks in Europe',
    description:
      'Charge point growth, operators and pricing across Germany,...',
    pages: 64,
    thumb: 'charging',
  },
  {
    id: 'pack-2w-3w-india',
    title: 'Two- and Three-Wheeler Electrification in India',
    description:
      'Shows adoption curves, price points and the fleet buyers drivin...',
    pages: 52,
    thumb: 'twowheeler',
  },
  {
    id: 'pack-policy-south-asia',
    title: 'EV Policy and Incentives Tracker: South Asia',
    description:
      'Summarises national and state schemes so you can compare site...',
    pages: 34,
    thumb: 'policy',
  },
  {
    id: 'pack-battery-cell',
    title: 'Battery Cell Localisation and Supply Chain',
    description:
      'Lists cell makers and localisation timelines so you can plan sourcin...',
    pages: 44,
    thumb: 'battery',
  },
  {
    id: 'pack-competitive-landscape',
    title: 'Competitive Landscape: South Asian EV Makers',
    description:
      'Benchmarks leading OEMs, margin profiles and distribution reach.',
    pages: 38,
    thumb: 'podium',
  },
];

function FrostLogoMark() {
  return (
    <span
      className="w-[40px] h-[40px] rounded-full bg-[#e6eaf0] inline-flex items-center justify-center shrink-0 shadow-[0_1px_3px_rgba(0,0,0,0.2)]"
      aria-hidden="true"
    >
      <span className="w-[24px] h-[24px] rounded-[6px] bg-[linear-gradient(180deg,#ffffff_0%,#dbeafe_100%)] inline-flex items-center justify-center shadow-[0_1px_2px_rgba(11,102,228,0.16)]">
        <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
          <defs>
            <linearGradient
              id="frostLogoGrad"
              x1="4"
              y1="4"
              x2="16"
              y2="16"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#0747a6" />
              <stop offset="55%" stopColor="#0b66e4" />
              <stop offset="100%" stopColor="#60b6ff" />
            </linearGradient>
          </defs>
          <path
            d="M4.5 5.25C4.5 4.56 5.06 4 5.75 4H15.5L14 7.2H7.75V9.2H12.75L11.4 12.2H7.75V16H4.5V5.25Z"
            fill="url(#frostLogoGrad)"
          />
        </svg>
      </span>
    </span>
  );
}

function MarketInsightsPixelIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true" className="shrink-0">
      <rect width="28" height="28" rx="7" fill="#e0f2fe" />
      <rect x="7.5" y="7.5" width="4" height="4.5" rx="0.8" fill="#0284c7" />
      <rect x="16.5" y="7.5" width="4" height="4.5" rx="0.8" fill="#38bdf8" />
      <rect x="7.5" y="16" width="4" height="4.5" rx="0.8" fill="#0369a1" />
      <rect x="16.5" y="16" width="4" height="4.5" rx="0.8" fill="#0284c7" />
    </svg>
  );
}

function ZeosBuilderPixelIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true" className="shrink-0">
      <rect width="28" height="28" rx="7" fill="#f3e8ff" />
      <rect x="7.5" y="8" width="3.5" height="3.5" rx="0.7" fill="#9333ea" />
      <rect x="17" y="8" width="3.5" height="3.5" rx="0.7" fill="#9333ea" />
      <rect x="12.25" y="12" width="3.5" height="3.5" rx="0.7" fill="#7e22ce" />
      <rect x="7.5" y="16.5" width="3.5" height="3.5" rx="0.7" fill="#a855f7" />
      <rect x="17" y="16.5" width="3.5" height="3.5" rx="0.7" fill="#a855f7" />
    </svg>
  );
}

function RightPanelAgentIcon({ kind }: { kind: RightPanelAgentIconKind }) {
  if (kind === 'zeos') return <ZeosBuilderPixelIcon />;
  if (kind === 'insights') return <MarketInsightsPixelIcon />;
  if (kind === 'chart' || kind === 'competitor') {
    return (
      <svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true" className="shrink-0">
        <rect width="28" height="28" rx="7" fill="#d1fae5" />
        <rect x="7.5" y="12.5" width="3.5" height="3.5" rx="0.8" fill="#059669" />
        <rect x="17" y="12.5" width="3.5" height="3.5" rx="0.8" fill="#059669" />
      </svg>
    );
  }
  if (kind === 'growth') {
    return (
      <svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true" className="shrink-0">
        <rect width="28" height="28" rx="7" fill="#ede9fe" />
        <rect x="7.5" y="8" width="3.5" height="3.5" rx="0.8" fill="#7c3aed" />
        <rect x="17" y="8" width="3.5" height="3.5" rx="0.8" fill="#7c3aed" />
        <rect x="9.5" y="16.5" width="9" height="3" rx="0.8" fill="#8b5cf6" />
      </svg>
    );
  }
  if (kind === 'certified' || kind === 'radar') {
    return (
      <svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true" className="shrink-0">
        <rect width="28" height="28" rx="7" fill="#a7f3d0" />
        <rect x="7" y="11.5" width="14" height="4" rx="1" fill="#047857" />
        <rect x="10.5" y="8.5" width="7" height="10" rx="1" fill="#065f46" opacity="0.7" />
      </svg>
    );
  }
  return (
    <svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true" className="shrink-0">
      <rect width="28" height="28" rx="7" fill="#ccfbf1" />
      <rect x="8" y="9" width="3.5" height="3.5" rx="0.8" fill="#0d9488" />
      <rect x="16.5" y="9" width="3.5" height="3.5" rx="0.8" fill="#0d9488" />
      <rect x="12.25" y="14" width="3.5" height="5" rx="0.8" fill="#0f766e" />
    </svg>
  );
}

function CoachAvatarMiniFrostSeal() {
  return (
    <span
      className="absolute -right-[2px] -bottom-[2px] w-[14px] h-[14px] rounded-full bg-white shadow-[0_1px_2px_rgba(15,23,42,0.2)] inline-flex items-center justify-center"
      aria-hidden="true"
    >
      <svg width="8" height="8" viewBox="0 0 20 20" fill="none">
        <path
          d="M4.5 5.25C4.5 4.56 5.06 4 5.75 4H15.5L14 7.2H7.75V9.2H12.75L11.4 12.2H7.75V16H4.5V5.25Z"
          fill="#0b66e4"
        />
      </svg>
    </span>
  );
}

function KnowledgePackMiniThumb({
  kind = 'map',
}: {
  kind?: KnowledgePackThumbKind;
}) {
  if (kind === 'robot') {
    return (
      <div
        className="w-[44px] h-[34px] rounded-[8px] bg-[linear-gradient(180deg,#e0f2fe_0%,#bae6fd_68%,#1e293b_68%,#0f172a_100%)] border border-[#e2e8f0] inline-flex items-center justify-center shrink-0 overflow-hidden"
        aria-hidden="true"
      >
        <svg width="32" height="24" viewBox="0 0 32 24" fill="none">
          <rect x="3" y="4" width="6" height="12" rx="1" fill="#cbd5e1" />
          <rect x="23" y="5" width="6" height="11" rx="1" fill="#cbd5e1" />
          <rect x="11" y="10" width="10" height="7" rx="2" fill="#ffffff" />
          <rect x="13" y="12" width="6" height="2.5" rx="0.8" fill="#0b66e4" />
          <circle cx="13.5" cy="18" r="1.4" fill="#334155" />
          <circle cx="18.5" cy="18" r="1.4" fill="#334155" />
        </svg>
      </div>
    );
  }
  if (kind === 'charging' || kind === 'twowheeler') {
    return (
      <div
        className="w-[44px] h-[34px] rounded-[8px] bg-[linear-gradient(180deg,#e6f0fa_0%,#dbeafe_74%,#cbd5e1_100%)] border border-[#e2e8f0] inline-flex items-center justify-center shrink-0 overflow-hidden"
        aria-hidden="true"
      >
        <svg width="34" height="24" viewBox="0 0 34 24" fill="none">
          <circle cx="27" cy="6" r="2.5" fill="#fde68a" />
          <rect x="4" y="11" width="26" height="9" rx="1.5" fill="#f8fafc" />
          <rect x="7" y="13" width="6" height="5" rx="1" fill="#38bdf8" />
          <rect x="15" y="13" width="6" height="5" rx="1" fill="#0284c7" />
          <rect x="23" y="13" width="4" height="5" rx="1" fill="#0ea5e9" />
        </svg>
      </div>
    );
  }
  if (kind === 'battery') {
    return (
      <div
        className="w-[44px] h-[34px] rounded-[8px] bg-[#f8fafc] border border-[#e2e8f0] inline-flex items-center justify-center shrink-0 overflow-hidden"
        aria-hidden="true"
      >
        <svg width="34" height="24" viewBox="0 0 34 24" fill="none">
          <rect x="3" y="6" width="14" height="12" rx="2" fill="#0f172a" />
          <rect x="5" y="8.5" width="4" height="2.5" rx="0.5" fill="#4ade80" />
          <rect x="11" y="8.5" width="4" height="2.5" rx="0.5" fill="#4ade80" />
          <rect x="5" y="13" width="4" height="2.5" rx="0.5" fill="#38bdf8" />
          <rect x="11" y="13" width="4" height="2.5" rx="0.5" fill="#38bdf8" />
          <path d="M21 8H30V18H21V8Z" fill="#e0e7ff" />
          <path d="M20 9L25.5 5L31 9" stroke="#6366f1" strokeWidth="1.4" />
        </svg>
      </div>
    );
  }
  if (kind === 'podium') {
    return (
      <div
        className="w-[44px] h-[34px] rounded-[8px] bg-[#faf7f2] border border-[#e2e8f0] inline-flex items-center justify-center shrink-0 overflow-hidden"
        aria-hidden="true"
      >
        <svg width="34" height="24" viewBox="0 0 34 24" fill="none">
          <rect x="6" y="13" width="6" height="7" rx="1" fill="#e2e8f0" />
          <rect x="14" y="9" width="6" height="11" rx="1" fill="#fed7aa" />
          <rect x="22" y="14" width="6" height="6" rx="1" fill="#cbd5e1" />
          <path d="M6 9L12 5L17 7L24 3" stroke="#22c55e" strokeWidth="1.4" />
        </svg>
      </div>
    );
  }
  return (
    <div
      className="w-[44px] h-[34px] rounded-[8px] bg-[linear-gradient(135deg,#f8fafc_0%,#eef5ff_100%)] border border-[#e2e8f0] inline-flex items-center justify-center shrink-0"
      aria-hidden="true"
    >
      <svg width="30" height="22" viewBox="0 0 30 22" fill="none">
        <rect x="2" y="3" width="21" height="16" rx="2" fill="#ffffff" stroke="#dbe7f6" />
        <path
          d="M5 9L10 6L15 11L20 7"
          stroke="#93c5fd"
          strokeWidth="1.2"
          fill="none"
        />
        <circle cx="8" cy="10" r="1.4" fill="#3b82f6" />
        <circle cx="13" cy="13" r="1.4" fill="#10b981" />
        <circle cx="17" cy="8" r="1.4" fill="#f59e0b" />
        <rect x="24" y="11" width="2" height="8" rx="0.5" fill="#1d4ed8" />
        <rect x="27" y="8" width="2" height="11" rx="0.5" fill="#2563eb" />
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
  const [activeLeftNav, setActiveLeftNav] = useState<LeftNavKey | null>(null);
  const [sidebarSearchOpen, setSidebarSearchOpen] = useState(false);
  const [sidebarSearchQuery, setSidebarSearchQuery] = useState('');
  const [chatsExpanded, setChatsExpanded] = useState(true);
  const [showAllChats, setShowAllChats] = useState(false);
  const [coachesExpanded, setCoachesExpanded] = useState(true);
  const [agentsExpanded, setAgentsExpanded] = useState(true);
  const [showAllAgents, setShowAllAgents] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [editingTitle, setEditingTitle] = useState(false);
  const [customTitlesById, setCustomTitlesById] = useState<Record<string, string>>(
    {},
  );
  const [extraTurnsByRequest, setExtraTurnsByRequest] = useState<
    Record<string, ProjectConversationTurn[]>
  >({});
  const [briefCollapsedById, setBriefCollapsedById] = useState<
    Record<string, boolean>
  >({});
  const [addedPackIds, setAddedPackIds] = useState<Record<string, boolean>>({});

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const caseStudyRef = useRef<HTMLDivElement | null>(null);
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

  const extraTurnsCount = activeTurnKey
    ? (extraTurnsByRequest[activeTurnKey]?.length ?? 0)
    : 0;

  useEffect(() => {
    if (!selectedMessageId) return;
    const frameId = window.requestAnimationFrame(() => {
      if (caseStudyRef.current) {
        caseStudyRef.current.scrollIntoView({
          behavior: 'auto',
          block: 'start',
        });
      } else {
        messagesEndRef.current?.scrollIntoView({ behavior: 'auto' });
      }
    });
    return () => window.cancelAnimationFrame(frameId);
  }, [selectedMessageId, chatSessionVersion]);

  useEffect(() => {
    if (selectedMessageId && extraTurnsCount > 0) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [selectedMessageId, extraTurnsCount]);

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

    const nextTurns: ProjectConversationTurn[] = [coachTurn];
    if (text.startsWith('Run Company 360')) {
      nextTurns.push(
        {
          id: `c360-turn-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          senderType: 'coach',
          senderName: 'Atlas Company 360',
          roleLabel: 'Company 360',
          timestamp: time,
          content: '__CORPORATE_360_REPORT__',
        },
        {
          id: `c360-p2-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          senderType: 'coach',
          senderName: 'Atlas Company 360',
          roleLabel: 'Company 360',
          timestamp: time,
          content: '__CORPORATE_360_PART2__',
        },
        {
          id: `c360-p3-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          senderType: 'coach',
          senderName: 'Atlas Company 360',
          roleLabel: 'Company 360',
          timestamp: time,
          content: '__CORPORATE_360_PART3__',
        },
      );
    } else if (text.startsWith('Continue with Part 2')) {
      nextTurns.push({
        id: `c360-p2-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        senderType: 'coach',
        senderName: 'Atlas Company 360',
        roleLabel: 'Company 360',
        timestamp: time,
        content: '__CORPORATE_360_PART2__',
      });
    } else if (text.startsWith('Continue with Part 3')) {
      nextTurns.push({
        id: `c360-p3-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        senderType: 'coach',
        senderName: 'Atlas Company 360',
        roleLabel: 'Company 360',
        timestamp: time,
        content: '__CORPORATE_360_PART3__',
      });
    }

    setExtraTurnsByRequest((prev) => ({
      ...prev,
      [activeTurnKey]: [...(prev[activeTurnKey] ?? []), ...nextTurns],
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

    const catalogPacks: CatalogKnowledgePack[] =
      matchedUser && matchedUser.purchasedPacks.length > 0
        ? [
            ...matchedUser.purchasedPacks.map((pack, idx) => ({
              id: pack.id,
              title: pack.title,
              description: pack.description,
              pages: pack.pages,
              thumb: (
                ['map', 'robot', 'charging', 'twowheeler'] as const
              )[idx % 4],
            })),
            ...DEFAULT_KNOWLEDGE_PACKS.filter(
              (dp) =>
                !matchedUser.purchasedPacks.some((mp) => mp.title === dp.title),
            ),
          ]
        : DEFAULT_KNOWLEDGE_PACKS;

    const knowledgePacks = catalogPacks;

    const displayedTitle =
      customTitlesById[selectedMessage.id] ?? selectedMessage.projectTitle;

    const agentOutcomes = selectedMessage.agentOutcomes ?? [];
    const blockers = selectedMessage.blockers ?? [];
    const primaryCaseStudy = selectedMessage.caseStudies?.[0] ?? null;
    const coachFocus = selectedMessage.coachFocus ?? [];
    const isBriefCollapsed = Boolean(briefCollapsedById[selectedMessage.id]);

    const scrollToCaseStudy = () => {
      setBriefCollapsedById((prev) => ({
        ...prev,
        [selectedMessage.id]: false,
      }));
      window.requestAnimationFrame(() => {
        caseStudyRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      });
    };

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
          placeholder={
            isListening
              ? 'Listening...'
              : `Reply to ${selectedMessage.senderName}...`
          }
          className="flex-1 min-w-0 border-0 outline-none bg-transparent text-[13.5px] text-[#0f172a] resize-none leading-[1.45] py-[4px] px-0 font-[inherit] placeholder:text-[#94a3b8]"
          aria-label={`Reply to ${selectedMessage.senderName}`}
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
            className="w-[32px] h-[32px] rounded-full border-0 bg-[#0b66e4] text-white inline-flex items-center justify-center cursor-pointer shrink-0 transition-colors duration-150 disabled:bg-[#b4d2f8] disabled:cursor-default"
            aria-label="Send message"
            title="Send message"
          >
            <Send size={14} strokeWidth={2} />
          </button>
        </div>
      </form>
    );

    return (
      <div className="h-screen w-full flex overflow-hidden bg-[#061b41] font-['Inter',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif]">
        {/* 1. Far-left Hub Rail (Full-height) */}
        <aside
          className="w-[62px] shrink-0 bg-[#061b41] flex flex-col items-center justify-between pt-[12px] max-md:hidden"
          aria-label="Workspace hubs"
        >
          <div className="w-full flex flex-col items-center gap-[11px]">
            <FrostLogoMark />

            <div className="w-[24px] h-px bg-white/[0.16] my-[2px]" />

            {HUB_ITEMS.map((hub) => {
              const isActive = activeHubId === hub.id;
              return (
                <div
                  key={hub.id}
                  className="relative w-full flex items-center justify-center"
                >
                  {isActive && (
                    <span
                      className="absolute left-0 top-1/2 -translate-y-1/2 w-[3.5px] h-[22px] rounded-r-[4px] bg-[#70c5f9]"
                      aria-hidden="true"
                    />
                  )}
                  <button
                    type="button"
                    className={`w-[32px] h-[32px] border-0 text-[13px] font-bold tracking-[-0.01em] inline-flex items-center justify-center cursor-pointer transition-all duration-150 ${
                      isActive
                        ? 'rounded-[13px] bg-white text-[#061b41] shadow-[0_2px_8px_rgba(0,0,0,0.22)]'
                        : 'rounded-full bg-[#1e325c] text-white hover:bg-[#273f70]'
                    }`}
                    onClick={() => setActiveHubId(hub.id)}
                    title={hub.label}
                    aria-label={hub.label}
                  >
                    {hub.short}
                  </button>
                </div>
              );
            })}

            <div className="w-[24px] h-px bg-white/[0.16] my-[2px]" />

            <button
              type="button"
              className="w-[32px] h-[32px] rounded-full border-0 bg-[#172950] text-[#9fb2cf] inline-flex items-center justify-center cursor-pointer transition-colors duration-150 hover:bg-[#22396a] hover:text-white"
              title="Builder & Agents"
              aria-label="Builder & Agents"
              onClick={() => {
                setRightPanelTab('suggested');
                setIsDetailsOpen(true);
              }}
            >
              <Code2 size={16} strokeWidth={1.85} />
            </button>

            <button
              type="button"
              className="w-[32px] h-[32px] rounded-full border-0 bg-[#172950] text-[#70c5f9] inline-flex items-center justify-center cursor-pointer transition-colors duration-150 hover:bg-[#22396a] hover:text-[#93d5fc]"
              title="Knowledge Marketplace"
              aria-label="Knowledge Marketplace"
              onClick={() => {
                setRightPanelTab('knowledge');
                setIsDetailsOpen(true);
              }}
            >
              <Store size={17} strokeWidth={1.85} />
            </button>
          </div>

          <div className="w-full py-[14px] border-t border-white/[0.14] flex items-center justify-center shrink-0">
            <button
              type="button"
              className="w-[32px] h-[32px] rounded-[8px] border-0 bg-transparent text-[#a3b5d1] inline-flex items-center justify-center cursor-pointer transition-colors duration-150 hover:bg-white/[0.1] hover:text-white"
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
          </div>
        </aside>

        {/* Right Main Column: Topbar + Workspace Columns */}
        <div className="flex-1 min-w-0 min-h-0 flex flex-col overflow-hidden bg-[#061b41]">
          {/* Top Navy Header Bar */}
          <header className="h-[52px] shrink-0 bg-[#061b41] text-white flex items-center justify-between gap-[16px] pr-[18px] pl-[10px]">
            <div className="flex items-center gap-[20px] min-w-0">
              <span className="text-[14px] font-bold tracking-[-0.015em] text-white shrink-0">
                Frost Atlas
              </span>

              <span className="text-[13.5px] font-medium text-white/92 whitespace-nowrap overflow-hidden text-ellipsis">
                {displayedTitle}
              </span>
            </div>

            <div className="flex items-center gap-[12px] shrink-0">
              <button
                type="button"
                className={`h-[32px] px-[14px] rounded-full border-0 text-white text-[12.5px] font-medium inline-flex items-center gap-[7px] cursor-pointer transition-colors duration-150 ${
                  isDetailsOpen
                    ? 'bg-white/[0.16] hover:bg-white/[0.22]'
                    : 'bg-white/[0.12] hover:bg-white/[0.18]'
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
                <Sparkles size={14} strokeWidth={1.85} />
                <span>Suggested</span>
              </button>

              <button
                type="button"
                className="w-[30px] h-[30px] rounded-[8px] border-0 bg-transparent text-white/85 inline-flex items-center justify-center cursor-pointer transition-colors duration-150 hover:bg-white/[0.12] hover:text-white"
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
                className="w-[30px] h-[30px] rounded-[8px] border-0 bg-transparent text-white/85 inline-flex items-center justify-center cursor-pointer transition-colors duration-150 hover:bg-white/[0.12] hover:text-white"
                aria-label="Connectors & tools"
                title="Project Details"
                onClick={() => {
                  setRightPanelTab('people');
                  setIsDetailsOpen(true);
                }}
              >
                <Cable size={15} strokeWidth={1.75} />
              </button>

              <div className="h-[32px] pl-[4px] pr-[2px] inline-flex items-center gap-[8px] text-[13px] text-white">
                <span
                  className="w-[15px] h-[6px] rounded-full bg-[#6ec8ff] inline-block shrink-0"
                  aria-hidden="true"
                />
                <span className="font-bold text-white tabular-nums">
                  {tokenDisplay}
                </span>
                <span className="font-normal text-white/[0.78]">tokens</span>
              </div>
            </div>
          </header>

          {/* Main 3-Column Body */}
          <div className="flex-1 min-h-0 flex overflow-hidden bg-[#061b41]">

          {/* 2. Left Workspace Sidebar */}
          <aside
            className="w-[244px] shrink-0 bg-white rounded-tl-[14px] border-r border-[#e6ebf2] flex flex-col min-h-0 overflow-hidden max-[1024px]:w-[214px] max-md:w-[200px] max-md:rounded-tl-none"
            aria-label="Hub workspace menu"
          >
            <div className="flex-1 min-h-0 overflow-y-auto pt-[16px] px-[14px] pb-[14px]">
              <div className="mb-[13px] px-[2px]">
                <h2 className="m-0 text-[13.5px] font-bold text-[#0f172a] tracking-[-0.015em]">
                  {activeHub.label}
                </h2>
              </div>

              <div className="flex items-center gap-[8px] mb-[10px]">
                {sidebarSearchOpen ? (
                  <div className="w-full h-[32px] pr-[6px] pl-[12px] rounded-full border border-[#91c0fa] bg-white flex items-center gap-[7px] animate-[sidebarSearchExpand_0.16s_ease-out] max-md:w-[185px]">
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
                      className="w-[24px] h-[24px] p-0 border-0 rounded-full bg-transparent text-[#64748b] inline-flex items-center justify-center shrink-0 cursor-pointer transition-colors duration-150 hover:bg-[#f1f5f9] hover:text-[#0f172a]"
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
                      className="flex-1 min-w-0 h-[32px] pl-[6px] pr-[12px] rounded-full border border-[#b9d4f7] bg-white text-[#0b66e4] text-[12.5px] font-medium inline-flex items-center gap-[9px] cursor-pointer whitespace-nowrap overflow-hidden text-ellipsis transition-colors duration-150 hover:bg-[#f4f9ff] hover:border-[#8bbaf5]"
                      onClick={() => composerInputRef.current?.focus()}
                    >
                      <span
                        className="w-[26px] h-[26px] rounded-full bg-[#eef5ff] text-[#0b66e4] inline-flex items-center justify-center shrink-0"
                        aria-hidden="true"
                      >
                        <Mic size={13} strokeWidth={2} />
                      </span>
                      <span className="truncate">Ask about project</span>
                    </button>

                    <button
                      type="button"
                      className="w-[32px] h-[32px] shrink-0 rounded-[12px] border border-[#e2e8f0] bg-white text-[#475569] inline-flex items-center justify-center cursor-pointer transition-colors duration-150 hover:bg-[#f8fafc] hover:text-[#0f172a]"
                      onClick={() => setSidebarSearchOpen(true)}
                      aria-label="Search chats"
                      title="Search chats"
                    >
                      <Search size={15} strokeWidth={1.75} />
                    </button>
                  </>
                )}
              </div>

              <button
                type="button"
                className="w-full h-[32px] rounded-[11px] border-0 bg-[#061c46] text-white text-[13px] font-semibold inline-flex items-center justify-center gap-[8px] cursor-pointer mb-[14px] transition-colors duration-150 hover:bg-[#0c2b61]"
                onClick={() => {
                  setActiveLeftNav(null);
                  onNewChat?.();
                  composerInputRef.current?.focus();
                }}
              >
                <SquarePen size={15} strokeWidth={1.85} />
                <span>New chat</span>
              </button>

              <nav
                className="flex flex-col gap-[2px]"
                aria-label="Workspace tools"
              >
                {(
                  [
                    {
                      key: 'home',
                      label: 'Home',
                      renderIcon: (active: boolean) => (
                        <NavHomeFilledIcon active={active} />
                      ),
                    },
                    {
                      key: 'progress',
                      label: 'Project progress',
                      renderIcon: (active: boolean) => (
                        <NavGridFilledIcon active={active} />
                      ),
                    },
                    {
                      key: 'saved',
                      label: 'Saved items',
                      renderIcon: (active: boolean) => (
                        <NavBookmarkFilledIcon active={active} />
                      ),
                    },
                    {
                      key: 'library',
                      label: 'Library',
                      renderIcon: (active: boolean) => (
                        <NavLibraryFilledIcon active={active} />
                      ),
                    },
                    {
                      key: 'knowledge',
                      label: 'Knowledge packs',
                      renderIcon: (active: boolean) => (
                        <NavFolderFilledIcon active={active} />
                      ),
                    },
                  ] as const
                ).map((item) => {
                  const isActive = activeLeftNav === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      className={`w-full h-[32px] px-[8px] border-0 rounded-[8px] text-[13px] flex items-center gap-[11px] text-left cursor-pointer transition-colors duration-140 ${
                        isActive
                          ? 'bg-[#eef5ff] text-[#0b66e4] font-medium'
                          : 'bg-transparent text-[#1e293b] font-normal hover:bg-[#f4f7fb] hover:text-[#0f172a]'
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
                      <span className="inline-flex items-center justify-center shrink-0">
                        {item.renderIcon(isActive)}
                      </span>
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>

              <div className="h-px bg-[#eef2f7] my-[12px]" />

              {/* Chats List */}
              <div>
                <div className="flex items-center justify-between py-[4px] px-[6px] mb-[4px]">
                  <button
                    type="button"
                    className="inline-flex items-center gap-[6px] border-0 bg-transparent p-0 text-[12px] font-medium text-[#64748b] cursor-pointer"
                    onClick={() => setChatsExpanded((prev) => !prev)}
                  >
                    <ChevronDown
                      size={12}
                      strokeWidth={1.9}
                      className={`text-[#64748b] transition-transform duration-150 ${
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
                          className={`w-full border-0 rounded-[9px] h-[32px] py-0 px-[10px] text-[12.5px] text-left cursor-pointer whitespace-nowrap overflow-hidden text-ellipsis transition-colors duration-140 ${
                            isActive
                              ? 'bg-[#edf4ff] text-[#0b66e4] font-medium'
                              : 'bg-transparent font-normal text-[#1e293b] hover:bg-[#f4f7fb] hover:text-[#0f172a]'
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
                        className="border-0 bg-transparent py-[7px] px-[10px] text-[12px] font-normal text-[#475569] text-left cursor-pointer hover:text-[#0f172a]"
                        onClick={() => setShowAllChats((prev) => !prev)}
                      >
                        {showAllChats ? 'Show fewer' : 'Show more'}
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Growth Coaches Section */}
              <div className="mt-[10px] pt-[4px]">
                <div className="flex items-center justify-between py-[4px] px-[6px] mb-[4px]">
                  <button
                    type="button"
                    className="inline-flex items-center gap-[6px] border-0 bg-transparent p-0 text-[12px] font-medium text-[#64748b] cursor-pointer"
                    onClick={() => setCoachesExpanded((prev) => !prev)}
                  >
                    <ChevronDown
                      size={12}
                      strokeWidth={1.9}
                      className={`text-[#64748b] transition-transform duration-150 ${
                        coachesExpanded ? '' : '-rotate-90'
                      }`}
                    />
                    <span>Growth coaches</span>
                  </button>
                </div>

                {coachesExpanded && (
                  <div className="flex items-center gap-[10px] py-[6px] px-[8px] rounded-[8px] cursor-pointer transition-colors duration-140 hover:bg-[#f4f7fb]">
                    <span className="relative w-[26px] h-[26px] rounded-full bg-[linear-gradient(135deg,#0284c7_0%,#0891b2_100%)] text-white text-[10px] font-bold inline-flex items-center justify-center shrink-0">
                      SJ
                      <span
                        className="absolute -right-[1px] -bottom-[1px] w-[8px] h-[8px] rounded-full bg-[#10b981] border-[1.5px] border-white"
                        aria-hidden="true"
                      />
                    </span>
                    <span className="text-[12.5px] font-normal text-[#1e293b] whitespace-nowrap overflow-hidden text-ellipsis">
                      Dr. Sarah Jenkins
                    </span>
                  </div>
                )}
              </div>

              {/* Agents (12) Section */}
              <div className="mt-[10px] pt-[4px]">
                <div className="flex items-center justify-between py-[4px] px-[6px] mb-[4px]">
                  <button
                    type="button"
                    className="inline-flex items-center gap-[6px] border-0 bg-transparent p-0 text-[12px] font-medium text-[#334155] cursor-pointer"
                    onClick={() => setAgentsExpanded((prev) => !prev)}
                  >
                    <ChevronDown
                      size={12}
                      strokeWidth={1.9}
                      className={`text-[#64748b] transition-transform duration-150 ${
                        agentsExpanded ? '' : '-rotate-90'
                      }`}
                    />
                    <span>Agents ({SIDEBAR_AGENTS.length})</span>
                  </button>
                </div>

                {agentsExpanded && (
                  <div className="flex flex-col gap-[2px]">
                    {(showAllAgents
                      ? SIDEBAR_AGENTS
                      : SIDEBAR_AGENTS.slice(0, 4)
                    ).map((agent) => (
                      <button
                        key={agent.id}
                        type="button"
                        className="w-full border-0 rounded-[8px] bg-transparent py-[6px] px-[8px] flex items-center gap-[10px] text-left cursor-pointer transition-colors duration-140 hover:bg-[#f4f7fb]"
                        onClick={() =>
                          handleSendMessage(
                            `Run ${agent.name} for ${displayedTitle}.`,
                          )
                        }
                      >
                        <AgentAvatar
                          name={agent.name}
                          variant={agent.variant}
                          size={20}
                        />
                        <span className="text-[12.5px] font-normal text-[#1e293b] whitespace-nowrap overflow-hidden text-ellipsis">
                          {agent.name}
                        </span>
                      </button>
                    ))}

                    <button
                      type="button"
                      className="border-0 bg-transparent py-[7px] px-[10px] text-[12px] font-normal text-[#475569] text-left cursor-pointer hover:text-[#0f172a]"
                      onClick={() => setShowAllAgents((prev) => !prev)}
                    >
                      {showAllAgents
                        ? 'Show fewer'
                        : `Show ${SIDEBAR_AGENTS.length - 4} more`}
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Member / Account Footer */}
            <div
              ref={accountMenuRef}
              className="relative shrink-0 flex items-center justify-between gap-[8px] py-[12px] px-[14px] border-t border-[#eef2f7] bg-white"
            >
              <div className="flex items-center gap-[10px] min-w-0">
                <span className="relative w-[34px] h-[34px] rounded-full bg-[#061b41] text-white text-[12px] font-bold inline-flex items-center justify-center shrink-0">
                  {getInitials(selectedMessage.senderName)}
                  <span
                    className="absolute -right-[1px] -bottom-[1px] w-[10px] h-[10px] rounded-full bg-[#10b981] border-[2px] border-white"
                    aria-hidden="true"
                  />
                </span>
                <div className="flex flex-col min-w-0">
                  <span className="text-[13px] font-bold text-[#0f172a] leading-[1.2] whitespace-nowrap overflow-hidden text-ellipsis">
                    {selectedMessage.senderName}
                  </span>
                  <span className="text-[11.5px] font-normal text-[#64748b] leading-[1.2] mt-[1px]">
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
                <Settings size={16} strokeWidth={1.65} />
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
                  <button
                    type="button"
                    className="w-full flex items-center gap-[8px] h-[32px] py-0 px-[10px] border-0 rounded-[7px] bg-transparent text-[var(--text-secondary)] text-[13px] font-medium text-left cursor-pointer transition-colors duration-150 hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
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
                      className="w-full flex items-center gap-[8px] h-[32px] py-0 px-[10px] border-0 rounded-[7px] bg-transparent text-[var(--text-secondary)] text-[13px] font-medium text-left cursor-pointer transition-colors duration-150 hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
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
                  <div className="w-full flex flex-col gap-[16px]">
                    {chatSessionVersion === 0 && (
                      <div
                        ref={caseStudyRef}
                        className="scroll-mt-3 flex flex-col gap-[12px]"
                      >
                        <article className="flex flex-col gap-[6px] py-[2px]">
                          <div className="flex items-center flex-wrap gap-[10px]">
                            <span className="w-[28px] h-[28px] rounded-full bg-[var(--navy)] text-white text-[10.5px] font-semibold tracking-[0.02em] inline-flex items-center justify-center shrink-0">
                              {getInitials(selectedMessage.senderName)}
                            </span>
                            <span className="text-[13.5px] font-semibold text-[#0f172a]">
                              {selectedMessage.senderName}
                            </span>
                            <span className="inline-flex items-center py-[1px] px-[8px] rounded-full bg-[#eef5ff] text-[#0b66e4] text-[11px] font-medium">
                              Shared project details
                            </span>
                          </div>
                          <p className="m-0 pl-[38px] text-[13.5px] leading-[1.55] text-[#1e293b] max-md:pl-0">
                            Shared the project details and case study brief for{' '}
                            <span className="font-medium text-[#0f172a]">
                              {displayedTitle}
                            </span>
                            .
                          </p>
                          <span className="self-end text-[11.5px] font-normal text-[#8492a6]">
                            {selectedMessage.sentAt}
                          </span>
                        </article>

                        <article
                          className="rounded-[14px] border border-[#dce7fb] bg-white shadow-[0_6px_22px_-12px_rgba(15,23,42,0.12),0_1px_3px_rgba(15,23,42,0.04)] overflow-hidden"
                        >
                          <header className="flex items-center justify-between gap-3 px-5 py-4 bg-[#f8fbff] border-b border-[#e8effa]">
                            <div className="flex items-center gap-3 min-w-0">
                              <span className="w-[34px] h-[34px] rounded-full bg-[#061b41] text-white text-[12px] font-bold inline-flex items-center justify-center shrink-0">
                                {getInitials(selectedMessage.senderName)}
                              </span>
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                                  <span className="text-[14px] font-semibold text-[#0f172a]">
                                    {displayedTitle}
                                  </span>
                                  <span className="w-[4px] h-[4px] rounded-full bg-[#64748b] inline-block shrink-0" />
                                  <span className="text-[13px] font-medium text-[#0b66e4]">
                                    Project Case Study Brief
                                  </span>
                                </div>
                                <div className="text-[12px] text-[#64748b] truncate">
                                  {selectedMessage.senderName} ·{' '}
                                  {selectedMessage.senderRole} ·{' '}
                                  {selectedMessage.organization} ·{' '}
                                  {selectedMessage.senderEmail}
                                </div>
                              </div>
                            </div>

                            <button
                              type="button"
                              className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#dbe7fb] bg-white px-2.5 py-1.5 text-[12px] font-medium text-[#334155] hover:bg-[#f1f5f9] shrink-0 cursor-pointer"
                              onClick={() =>
                                setBriefCollapsedById((prev) => ({
                                  ...prev,
                                  [selectedMessage.id]: !isBriefCollapsed,
                                }))
                              }
                              aria-expanded={!isBriefCollapsed}
                            >
                              <span>
                                {isBriefCollapsed ? 'Expand brief' : 'Collapse'}
                              </span>
                              <ChevronDown
                                size={14}
                                strokeWidth={1.85}
                                className={`transition-transform duration-150 ${
                                  isBriefCollapsed ? '-rotate-90' : ''
                                }`}
                              />
                            </button>
                          </header>

                          {!isBriefCollapsed && (
                            <div className="px-5 py-5 flex flex-col gap-6">
                              {/* Meta strip */}
                              <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 pb-4 border-b border-[var(--border-subtle)]">
                                <div className="flex flex-wrap items-center gap-x-8 gap-y-2">
                                  <div className="flex flex-col gap-[2px]">
                                    <span className="text-[11px] text-[var(--text-muted)]">
                                      Workspace Hub
                                    </span>
                                    <span className="text-[12.5px] font-medium text-[var(--text-primary)]">
                                      {selectedMessage.hub}
                                    </span>
                                  </div>
                                  <div className="flex flex-col gap-[2px]">
                                    <span className="text-[11px] text-[var(--text-muted)]">
                                      Submitted
                                    </span>
                                    <span className="text-[12.5px] font-medium text-[var(--text-primary)]">
                                      {selectedMessage.sentAt}
                                    </span>
                                  </div>
                                </div>
                              </div>

                              {/* 1. Project Summary & Where the User Got Stuck */}
                              <div className="grid grid-cols-2 gap-6 pb-5 border-b border-[var(--border-subtle)] max-md:grid-cols-1">
                                <div className="flex flex-col gap-3">
                                  <h2 className="m-0 text-[14px] font-semibold text-[var(--text-primary)]">
                                    Project Summary
                                  </h2>
                                  <p className="m-0 text-[13.5px] font-medium text-[var(--text-primary)] leading-[1.6]">
                                    {selectedMessage.objective ??
                                      selectedMessage.projectSummary}
                                  </p>
                                  <blockquote className="mt-1 mx-0 mb-0 py-1 pr-0 pl-3.5 border-l-[2.5px] border-l-[#061b41]">
                                    <p className="m-0 text-[12.5px] text-[var(--text-secondary)] leading-[1.6]">
                                      &ldquo;{selectedMessage.message}&rdquo;
                                    </p>
                                  </blockquote>
                                </div>

                                <div className="pl-5 border-l border-[var(--border-subtle)] flex flex-col gap-3 max-md:pl-0 max-md:border-l-0 max-md:pt-4 max-md:border-t">
                                  <h2 className="m-0 text-[14px] font-semibold text-[var(--text-primary)]">
                                    Where the User Got Stuck
                                  </h2>
                                  {blockers.length > 0 ? (
                                    <ol className="list-none m-0 p-0 flex flex-col">
                                      {blockers.map((blocker, idx) => (
                                        <li
                                          key={blocker.id}
                                          className="flex items-start gap-2.5 py-2.5 border-b border-[var(--border-subtle)] first:pt-0 last:pb-0 last:border-b-0"
                                        >
                                          <span className="text-[12.5px] font-semibold text-[#b45309] tabular-nums leading-[1.5] shrink-0">
                                            {idx + 1}.
                                          </span>
                                          <div className="flex flex-col gap-0.5">
                                            <h3 className="m-0 text-[13px] font-semibold text-[var(--text-primary)] leading-[1.4]">
                                              {blocker.title}
                                            </h3>
                                            <p className="m-0 text-[12.5px] text-[var(--text-secondary)] leading-[1.55]">
                                              {blocker.detail}
                                            </p>
                                          </div>
                                        </li>
                                      ))}
                                    </ol>
                                  ) : (
                                    <p className="m-0 text-[12.5px] text-[var(--text-secondary)] leading-[1.6]">
                                      Reviewing partner alignment and commercial
                                      sequencing with the Growth Coach.
                                    </p>
                                  )}
                                </div>
                              </div>

                              {/* 2. Agents Used & Outputs Delivered */}
                              <section className="pb-5 border-b border-[var(--border-subtle)]">
                                <h2 className="m-0 mb-3.5 text-[14px] font-semibold text-[var(--text-primary)]">
                                  Agents Used &amp; Outputs Delivered
                                </h2>
                                <div className="flex flex-col">
                                  {(agentOutcomes.length > 0
                                    ? agentOutcomes
                                    : selectedMessage.agentsInvolved.map(
                                        (name, index) => ({
                                          id: `fallback-ao-${index}`,
                                          agentName: name,
                                          agentRole: 'Project Agent',
                                          promptedTask:
                                            selectedMessage.projectSummary,
                                          outputDelivered:
                                            selectedMessage.contextPack,
                                          gapOrLimitation:
                                            'Awaiting coach review to resolve strategic trade-offs.',
                                          tokensUsed: '—',
                                          ranAt: selectedMessage.sentAt,
                                        }),
                                      )
                                  ).map((item) => (
                                    <div
                                      key={item.id}
                                      className="grid grid-cols-[190px_minmax(0,1fr)] gap-5 py-3.5 border-b border-[var(--border-subtle)] first:pt-0 last:pb-0 last:border-b-0 max-md:grid-cols-1 max-md:gap-2.5"
                                    >
                                      <div className="flex items-start gap-2.5">
                                        <span className="w-[28px] h-[28px] rounded-full bg-[#eef3fa] text-[#061b41] text-[10.5px] font-bold inline-flex items-center justify-center shrink-0 mt-0.5">
                                          {getInitials(item.agentName)}
                                        </span>
                                        <div className="flex flex-col gap-0.5 min-w-0">
                                          <div className="text-[13px] font-semibold text-[var(--text-primary)] leading-[1.35]">
                                            {item.agentName}
                                          </div>
                                          <div className="text-[11.5px] text-[var(--text-muted)]">
                                            {item.tokensUsed} · {item.ranAt}
                                          </div>
                                        </div>
                                      </div>

                                      <div className="flex flex-col gap-2">
                                        <div className="grid grid-cols-[110px_minmax(0,1fr)] gap-3 items-baseline max-sm:grid-cols-1 max-sm:gap-0.5">
                                          <span className="text-[12px] font-medium text-[var(--text-muted)]">
                                            Output Received
                                          </span>
                                          <span className="text-[12.5px] text-[var(--text-primary)] font-medium leading-[1.55]">
                                            {item.outputDelivered}
                                          </span>
                                        </div>
                                        <div className="grid grid-cols-[110px_minmax(0,1fr)] gap-3 items-baseline pl-2.5 border-l-2 border-l-[#cbd5e1] max-sm:grid-cols-1 max-sm:gap-0.5">
                                          <span className="text-[12px] font-medium text-[var(--text-muted)]">
                                            Where it Stopped
                                          </span>
                                          <span className="text-[12.5px] text-[var(--text-secondary)] leading-[1.55]">
                                            {item.gapOrLimitation}
                                          </span>
                                        </div>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </section>

                              {/* 3. Single Reference Case Study */}
                              {primaryCaseStudy && (
                                <section className="pb-5 border-b border-[var(--border-subtle)]">
                                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1.5 mb-3.5">
                                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                      <h2 className="m-0 text-[14px] font-semibold text-[var(--text-primary)]">
                                        Case Study
                                      </h2>
                                      <span
                                        className="w-[4px] h-[4px] rounded-full bg-[var(--text-muted)] inline-block shrink-0"
                                        aria-hidden="true"
                                      />
                                      <span className="text-[13.5px] font-semibold text-[var(--text-primary)]">
                                        {primaryCaseStudy.title}
                                      </span>
                                      <span className="text-[12.5px] text-[var(--text-muted)]">
                                        ({primaryCaseStudy.regionOrSector})
                                      </span>
                                    </div>
                                    <span className="text-[12.5px] font-semibold text-[#0f766e]">
                                      {primaryCaseStudy.outcomeMetric}
                                    </span>
                                  </div>

                                  <div className="grid grid-cols-3 gap-5 max-md:grid-cols-1 max-md:gap-3">
                                    <div className="flex flex-col gap-1">
                                      <span className="text-[12px] font-semibold text-[var(--text-primary)]">
                                        Problem
                                      </span>
                                      <p className="m-0 text-[12.5px] text-[var(--text-secondary)] leading-[1.55]">
                                        {primaryCaseStudy.problem}
                                      </p>
                                    </div>
                                    <div className="flex flex-col gap-1">
                                      <span className="text-[12px] font-semibold text-[var(--text-primary)]">
                                        Coaching Approach
                                      </span>
                                      <p className="m-0 text-[12.5px] text-[var(--text-secondary)] leading-[1.55]">
                                        {primaryCaseStudy.approach}
                                      </p>
                                    </div>
                                    <div className="flex flex-col gap-1">
                                      <span className="text-[12px] font-semibold text-[var(--text-primary)]">
                                        Result
                                      </span>
                                      <p className="m-0 text-[12.5px] text-[var(--text-secondary)] leading-[1.55]">
                                        {primaryCaseStudy.result}
                                      </p>
                                    </div>
                                  </div>
                                </section>
                              )}

                              {/* 4. Knowledge Packs & Session Focus */}
                              <div className="grid grid-cols-2 gap-6 max-md:grid-cols-1">
                                <div>
                                  <h2 className="m-0 text-[14px] font-semibold text-[var(--text-primary)]">
                                    Knowledge Packs
                                  </h2>
                                  <div className="mt-3 flex flex-col">
                                    {knowledgePacks.slice(0, 3).map((pack) => (
                                      <div
                                        key={pack.id}
                                        className="flex items-center gap-2.5 py-2.5 border-b border-[var(--border-subtle)] first:pt-0 last:pb-0 last:border-b-0"
                                      >
                                        <PdfFileIcon />
                                        <div className="flex flex-col gap-0.5 min-w-0">
                                          <div className="text-[12.5px] font-medium text-[var(--text-primary)]">
                                            {pack.title}
                                          </div>
                                          <div className="text-[11.5px] text-[var(--text-muted)]">
                                            {pack.pages} pages
                                          </div>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>

                                <div className="pl-5 border-l border-[var(--border-subtle)] max-md:pl-0 max-md:border-l-0 max-md:pt-4 max-md:border-t">
                                  <h2 className="m-0 text-[14px] font-semibold text-[var(--text-primary)]">
                                    Session Focus
                                  </h2>
                                  <ol className="list-none mt-3 mx-0 mb-0 p-0 flex flex-col">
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
                                        className="flex items-start gap-2 py-2.5 border-b border-[var(--border-subtle)] text-[12.5px] text-[var(--text-secondary)] leading-[1.55] first:pt-0 last:pb-0 last:border-b-0"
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
                            </div>
                          )}
                        </article>
                      </div>
                    )}

                    {activeConversation.map((turn) => {
                      const isCoach = turn.senderType === 'coach';
                      const displayName = isCoach ? coachName : turn.senderName;
                      return (
                        <article
                          key={turn.id}
                          className="flex flex-col gap-[6px] py-[2px]"
                        >
                          <div className="flex items-center flex-wrap gap-[10px]">
                            <span
                              className={
                                isCoach
                                  ? 'w-[28px] h-[28px] rounded-full bg-[#0891b2] text-white text-[10.5px] font-semibold tracking-[0.02em] inline-flex items-center justify-center shrink-0'
                                  : 'w-[28px] h-[28px] rounded-full bg-[var(--navy)] text-white text-[10.5px] font-semibold tracking-[0.02em] inline-flex items-center justify-center shrink-0'
                              }
                            >
                              {getInitials(displayName)}
                            </span>
                            <span className="text-[13.5px] font-semibold text-[#0f172a]">
                              {displayName}
                            </span>
                          </div>
                          {turn.content === '__CORPORATE_360_REPORT__' ? (
                            <div className="pl-[38px] max-md:pl-0">
                              <Corporate360ReportCard
                                onContinuePart={(part) =>
                                  handleSendMessage(
                                    `Continue with Part ${part} for TVS Motor Company and its scooter platform`,
                                  )
                                }
                              />
                            </div>
                          ) : turn.content === '__CORPORATE_360_PART2__' ? (
                            <div className="pl-[38px] max-md:pl-0">
                              <Corporate360Part2Card
                                onContinuePart3={() =>
                                  handleSendMessage(
                                    'Continue with Part 3 for TVS Motor Company and its scooter platform',
                                  )
                                }
                              />
                            </div>
                          ) : turn.content === '__CORPORATE_360_PART3__' ? (
                            <div className="pl-[38px] max-md:pl-0">
                              <Corporate360Part3Card />
                            </div>
                          ) : (
                            <p className="m-0 pl-[38px] text-[13.5px] leading-[1.55] text-[#1e293b] whitespace-pre-wrap max-md:pl-0">
                              {turn.content}
                            </p>
                          )}
                          <span className="self-end text-[11.5px] font-normal text-[#8492a6]">
                            {turn.timestamp}
                          </span>
                        </article>
                      );
                    })}
                    <div ref={messagesEndRef} />
                  </div>
                </div>

                <div className="pt-[12px] px-[36px] pb-[20px] w-full shrink-0 max-md:px-[16px]">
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
                          className="bg-white border border-[#e6ebf2] rounded-full h-[32px] py-0 px-[18px] text-[12.5px] font-normal text-[#1e293b] text-left cursor-pointer shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-colors duration-150 hover:border-[#cbd5e1] hover:bg-[#f8fbff]"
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
              className="w-[302px] shrink-0 bg-white rounded-tr-[14px] border-l border-[#e6ebf2] flex flex-col min-h-0 overflow-hidden max-[1024px]:w-[268px] max-md:hidden"
              aria-label="Suggested panel"
            >
              <div className="flex items-center justify-between gap-[6px] py-[10px] px-[14px] border-b border-[#eef2f7] shrink-0">
                <div className="flex items-center gap-[4px]">
                  <button
                    type="button"
                    className={`inline-flex items-center justify-center border-0 rounded-[10px] cursor-pointer transition-colors duration-150 ${
                      rightPanelTab === 'suggested'
                        ? 'gap-[7px] py-[6px] px-[12px] bg-[#f1f4f8] text-[#0f172a] text-[13px] font-semibold'
                        : 'w-[34px] h-[32px] bg-transparent text-[#334155] hover:bg-[#f4f6f9] hover:text-[#0f172a]'
                    }`}
                    onClick={() => setRightPanelTab('suggested')}
                    title="Suggested"
                    aria-label="Suggested"
                  >
                    <Sparkles size={15} strokeWidth={1.85} />
                    {rightPanelTab === 'suggested' && <span>Suggested</span>}
                  </button>

                  <button
                    type="button"
                    className={`inline-flex items-center justify-center border-0 rounded-[10px] cursor-pointer transition-colors duration-150 ${
                      rightPanelTab === 'overview'
                        ? 'gap-[7px] py-[6px] px-[12px] bg-[#f1f4f8] text-[#0f172a] text-[13px] font-semibold'
                        : 'w-[34px] h-[32px] bg-transparent text-[#334155] hover:bg-[#f4f6f9] hover:text-[#0f172a]'
                    }`}
                    onClick={() => setRightPanelTab('overview')}
                    title="Agents"
                    aria-label="Agents"
                  >
                    <LayoutGrid size={15} strokeWidth={1.75} />
                    {rightPanelTab === 'overview' && <span>Agents</span>}
                  </button>

                  <button
                    type="button"
                    className={`inline-flex items-center justify-center border-0 rounded-[10px] cursor-pointer transition-colors duration-150 ${
                      rightPanelTab === 'people'
                        ? 'gap-[7px] py-[6px] px-[12px] bg-[#f1f4f8] text-[#0f172a] text-[13px] font-semibold'
                        : 'w-[34px] h-[32px] bg-transparent text-[#334155] hover:bg-[#f4f6f9] hover:text-[#0f172a]'
                    }`}
                    onClick={() => setRightPanelTab('people')}
                    title="People"
                    aria-label="People"
                  >
                    <User size={15} strokeWidth={1.75} />
                    {rightPanelTab === 'people' && <span>People</span>}
                  </button>

                  <button
                    type="button"
                    className={`inline-flex items-center justify-center border-0 rounded-[10px] cursor-pointer transition-colors duration-150 ${
                      rightPanelTab === 'knowledge'
                        ? 'gap-[7px] py-[6px] px-[12px] bg-[#f1f4f8] text-[#0f172a] text-[13px] font-semibold'
                        : 'w-[34px] h-[32px] bg-transparent text-[#334155] hover:bg-[#f4f6f9] hover:text-[#0f172a]'
                    }`}
                    onClick={() => setRightPanelTab('knowledge')}
                    title="Knowledge packs"
                    aria-label="Knowledge packs"
                  >
                    <Folder size={15} strokeWidth={1.75} />
                    {rightPanelTab === 'knowledge' && <span>Packs</span>}
                  </button>
                </div>

                <button
                  type="button"
                  className="w-[32px] h-[32px] border-0 rounded-[9px] bg-transparent text-[#334155] inline-flex items-center justify-center cursor-pointer hover:bg-[#f4f6f9] hover:text-[#0f172a]"
                  onClick={() => setIsDetailsOpen(false)}
                  title="Collapse panel"
                  aria-label="Collapse panel"
                >
                  <PanelRightClose size={16} strokeWidth={1.75} />
                </button>
              </div>

              <div className="flex-1 min-h-0 overflow-y-auto pt-[16px] px-[16px] pb-[20px]">
                {rightPanelTab === 'suggested' && (
                  <div className="flex flex-col gap-[22px]">
                    {/* Agents */}
                    <div className="flex flex-col gap-[10px]">
                      <span className="text-[12.5px] font-normal text-[#475569]">
                        Agents
                      </span>

                      <button
                        type="button"
                        className="flex items-start gap-[11px] cursor-pointer p-[8px] -mx-[8px] rounded-[12px] border-0 bg-transparent text-left transition-colors duration-140 hover:bg-[#f6f9fe]"
                        onClick={() =>
                          handleSendMessage(
                            `Run Market Insights analysis for ${displayedTitle}.`,
                          )
                        }
                      >
                        <MarketInsightsPixelIcon />
                        <div className="flex-1 min-w-0 flex flex-col gap-[2px]">
                          <div className="text-[13px] font-semibold text-[#0f172a] leading-[1.3]">
                            Market Insights
                          </div>
                          <div className="text-[12px] font-normal text-[#475569] leading-[1.4]">
                            Quick, sourced answers about any market you follow.
                          </div>
                        </div>
                      </button>

                      <button
                        type="button"
                        className="flex items-start gap-[11px] cursor-pointer p-[8px] -mx-[8px] rounded-[12px] border-0 bg-transparent text-left transition-colors duration-140 hover:bg-[#f6f9fe]"
                        onClick={() =>
                          handleSendMessage(
                            `Configure a custom workflow in ZEOS AI Builder for ${displayedTitle}.`,
                          )
                        }
                      >
                        <ZeosBuilderPixelIcon />
                        <div className="flex-1 min-w-0 flex flex-col gap-[2px]">
                          <div className="text-[13px] font-semibold text-[#0f172a] leading-[1.3]">
                            ZEOS AI Builder
                          </div>
                          <div className="text-[12px] font-normal text-[#475569] leading-[1.4]">
                            Build your own agents and apps without writing code.
                          </div>
                        </div>
                      </button>
                    </div>

                    {/* Featured App Card */}
                    <div className="relative bg-white border border-[#d7e0ea] rounded-[14px] pt-[16px] px-[16px] pb-[14px] mt-[2px]">
                      <div
                        className="pointer-events-none absolute inset-x-0 top-0 h-[44px] rounded-t-[14px] bg-[radial-gradient(#d8e4f3_1.1px,transparent_1.1px)] [background-size:9px_9px] [mask-image:linear-gradient(180deg,#000_0%,transparent_100%)]"
                        aria-hidden="true"
                      />
                      <span className="absolute -top-[10px] right-[12px] bg-[#0074e4] text-white text-[11px] font-semibold py-[2px] px-[10px] rounded-full leading-[1.3]">
                        App
                      </span>
                      <div className="relative text-[13px] font-bold text-[#0f172a] mb-[5px]">
                        Revenue Leakage Analyser
                      </div>
                      <p className="relative mt-0 mx-0 mb-[11px] text-[12px] text-[#475569] leading-[1.45]">
                        Build an app that catches discounts above the agreed
                        rate before orders go out.
                      </p>
                      <button
                        type="button"
                        className="relative border-0 bg-transparent p-0 text-[12.5px] font-semibold text-[#0b66e4] underline underline-offset-4 decoration-[#9ec5f8] cursor-pointer hover:text-[#084fc2]"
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
                      <span className="text-[12.5px] font-normal text-[#475569]">
                        Growth coaches
                      </span>

                      {SUGGESTED_COACHES.map((coach) => (
                        <button
                          key={coach.id}
                          type="button"
                          className="flex items-start gap-[11px] border-0 bg-transparent p-[6px] -mx-[6px] rounded-[12px] text-left cursor-pointer transition-colors duration-140 hover:bg-[#f6f9fe]"
                          onClick={() =>
                            handleSendMessage(
                              `Prepare a briefing note to share with ${coach.name}.`,
                            )
                          }
                        >
                          <span className="relative w-[34px] h-[34px] rounded-full bg-[linear-gradient(135deg,#0284c7_0%,#0891b2_100%)] text-white text-[11.5px] font-bold inline-flex items-center justify-center shrink-0">
                            {coach.initials}
                            <CoachAvatarMiniFrostSeal />
                          </span>
                          <div className="flex-1 min-w-0 flex flex-col gap-[2px]">
                            <div className="text-[13px] font-semibold text-[#0f172a] leading-[1.3]">
                              {coach.name}
                            </div>
                            <div className="text-[12px] font-normal text-[#475569] leading-[1.4]">
                              {coach.subtitle}
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>

                    {/* Knowledge packs */}
                    <div className="flex flex-col gap-[10px]">
                      <span className="text-[12.5px] font-normal text-[#475569]">
                        Knowledge packs
                      </span>

                      <div className="flex flex-col gap-[4px]">
                        {knowledgePacks.slice(0, 2).map((pack) => {
                          const isAdded = Boolean(addedPackIds[pack.id]);
                          return (
                            <div
                              key={pack.id}
                              className="group/pack relative flex items-start gap-[11px] cursor-pointer p-[8px] -mx-[8px] rounded-[12px] transition-colors duration-140 hover:bg-[#f5f8fe]"
                              onClick={() =>
                                handleSendMessage(
                                  `Summarize key takeaways from ${pack.title}.`,
                                )
                              }
                            >
                              <KnowledgePackMiniThumb kind={pack.thumb} />
                              <div className="flex-1 min-w-0 flex flex-col gap-[3px]">
                                <div className="text-[13px] font-semibold text-[#0f172a] leading-[1.35] group-hover/pack:pr-[64px]">
                                  {pack.title}
                                </div>
                                <div className="text-[12px] font-normal text-[#475569] leading-[1.4]">
                                  {pack.description}
                                </div>
                              </div>
                              <button
                                type="button"
                                className={`absolute top-[8px] right-[8px] rounded-[10px] border border-[#dce4ef] bg-white px-[9px] py-[4px] text-[12px] font-semibold inline-flex items-center gap-[4px] shadow-[0_1px_2px_rgba(15,23,42,0.04)] cursor-pointer transition-opacity duration-140 ${
                                  isAdded
                                    ? 'opacity-100 text-[#15803d] border-[#bbf7d0] bg-[#f0fdf4]'
                                    : 'opacity-0 text-[#0b66e4] group-hover/pack:opacity-100 hover:bg-[#f8fafc]'
                                }`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setAddedPackIds((prev) => ({
                                    ...prev,
                                    [pack.id]: !prev[pack.id],
                                  }));
                                }}
                              >
                                {isAdded ? (
                                  <>
                                    <Check size={12} strokeWidth={2.3} />
                                    <span>Added</span>
                                  </>
                                ) : (
                                  <>
                                    <Plus size={12} strokeWidth={2.2} />
                                    <span>Add</span>
                                  </>
                                )}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {rightPanelTab === 'overview' && (
                  <div className="flex flex-col gap-[4px]">
                    {RIGHT_PANEL_AGENTS.map((agent) => (
                      <div
                        key={agent.id}
                        className="group/agent relative flex items-start gap-[11px] cursor-pointer p-[10px] -mx-[8px] rounded-[12px] transition-colors duration-140 hover:bg-[#f6f9fe]"
                        onClick={() =>
                          handleSendMessage(
                            `Run ${agent.name} for ${displayedTitle}.`,
                          )
                        }
                      >
                        <RightPanelAgentIcon kind={agent.icon} />
                        <div className="flex-1 min-w-0 flex flex-col gap-[3px]">
                          <div
                            className={`text-[13px] font-semibold text-[#0f172a] leading-[1.3] ${
                              agent.completed
                                ? 'pr-[30px]'
                                : 'group-hover/agent:pr-[56px]'
                            }`}
                          >
                            {agent.name}
                          </div>
                          <div className="text-[12px] font-normal text-[#475569] leading-[1.45]">
                            {agent.description}
                          </div>
                        </div>
                        {agent.completed ? (
                          <span
                            className="w-[22px] h-[22px] rounded-full bg-[#dcfce7] text-[#15803d] inline-flex items-center justify-center shrink-0 mt-[1px]"
                            aria-label="Completed"
                          >
                            <Check size={12} strokeWidth={2.5} />
                          </span>
                        ) : (
                          <span className="opacity-0 group-hover/agent:opacity-100 absolute top-[10px] right-[10px] rounded-[10px] border border-[#dce4ef] bg-white px-[11px] py-[4px] text-[12px] font-semibold text-[#0b66e4] shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-opacity duration-140">
                            Start
                          </span>
                        )}
                      </div>
                    ))}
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
                      <span className="text-[12.5px] font-normal text-[#475569]">
                        Growth coaches
                      </span>
                      {SUGGESTED_COACHES.map((coach) => (
                        <div
                          key={coach.id}
                          className="flex items-start gap-[11px]"
                        >
                          <span className="relative w-[34px] h-[34px] rounded-full bg-[linear-gradient(135deg,#0284c7_0%,#0891b2_100%)] text-white text-[11.5px] font-bold inline-flex items-center justify-center shrink-0">
                            {coach.initials}
                            <CoachAvatarMiniFrostSeal />
                          </span>
                          <div className="flex-1 min-w-0 flex flex-col gap-[2px]">
                            <div className="text-[13px] font-semibold text-[#0f172a] leading-[1.3]">
                              {coach.name}
                            </div>
                            <div className="text-[12px] font-normal text-[#475569] leading-[1.4]">
                              {coach.subtitle}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    <button
                      type="button"
                      className="w-full mt-[4px] inline-flex items-center justify-center gap-[6px] h-[32px] py-0 px-[14px] rounded-[var(--radius-md)] text-[13px] font-medium leading-none cursor-pointer border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)] whitespace-nowrap hover:bg-[#f8fafc]"
                      onClick={scrollToCaseStudy}
                    >
                      <BookOpen size={14} strokeWidth={1.75} />
                      <span>Jump to Case Study in Chat</span>
                    </button>
                  </div>
                )}

                {rightPanelTab === 'knowledge' && (
                  <div className="flex flex-col gap-[4px]">
                    {knowledgePacks.map((pack) => {
                      const isAdded = Boolean(addedPackIds[pack.id]);
                      return (
                        <div
                          key={pack.id}
                          className="group/pack relative flex items-start gap-[11px] cursor-pointer p-[10px] -mx-[8px] rounded-[12px] transition-colors duration-140 hover:bg-[#f5f8fe]"
                          onClick={() =>
                            handleSendMessage(
                              `Summarize key takeaways from ${pack.title}.`,
                            )
                          }
                        >
                          <KnowledgePackMiniThumb kind={pack.thumb} />
                          <div className="flex-1 min-w-0 flex flex-col gap-[3px]">
                            <div className="text-[13px] font-semibold text-[#0f172a] leading-[1.35] group-hover/pack:pr-[64px]">
                              {pack.title}
                            </div>
                            <div className="text-[12px] font-normal text-[#475569] leading-[1.4]">
                              {pack.description}
                            </div>
                          </div>
                          <button
                            type="button"
                            className={`absolute top-[10px] right-[8px] rounded-[10px] border border-[#dce4ef] bg-white px-[9px] py-[4px] text-[12px] font-semibold inline-flex items-center gap-[4px] shadow-[0_1px_2px_rgba(15,23,42,0.04)] cursor-pointer transition-opacity duration-140 ${
                              isAdded
                                ? 'opacity-100 text-[#15803d] border-[#bbf7d0] bg-[#f0fdf4]'
                                : 'opacity-0 text-[#0b66e4] group-hover/pack:opacity-100 hover:bg-[#f8fafc]'
                            }`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setAddedPackIds((prev) => ({
                                ...prev,
                                [pack.id]: !prev[pack.id],
                              }));
                            }}
                          >
                            {isAdded ? (
                              <>
                                <Check size={12} strokeWidth={2.3} />
                                <span>Added</span>
                              </>
                            ) : (
                              <>
                                <Plus size={12} strokeWidth={2.2} />
                                <span>Add</span>
                              </>
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </aside>
          )}
          </div>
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
