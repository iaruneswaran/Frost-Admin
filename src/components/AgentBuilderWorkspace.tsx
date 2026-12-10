import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import {
  ArrowRight,
  Check,
  ChevronLeft,
  Circle,
  Cloud,
  Database,
  FileText,
  Globe,
  HardDrive,
  Loader2,
  Lock,
  MessageSquare,
  NotebookText,
  Plus,
  Rocket,
  Send,
  Sparkles,
  Trash2,
  Upload,
  Users,
  Webhook,
  Wrench,
  X,
} from 'lucide-react';
import type {
  Agent,
  AgentKnowledgeSource,
  AgentKnowledgeType,
  AgentStatus,
  AgentToolConfig,
  AgentVisibility,
  McpToolConfig,
} from '../types';
import { getSubtoolsForMcpTool, mergeAgentTools } from '../utils/mcpTools';
import { AgentAvatar } from './AgentAvatar';
import { DynamicStringList } from './DynamicStringList';
import { FilterSelect } from './FilterSelect';
import { McpToolIcon } from './McpToolIcon';
import { SearchInput } from './SearchInput';

type SectionId =
  | 'general'
  | 'instructions'
  | 'knowledge'
  | 'tools'
  | 'testing'
  | 'publish';

interface NavSectionItem {
  id: SectionId;
  label: string;
  subtitle: string;
}

const STUDIO_SECTIONS: NavSectionItem[] = [
  {
    id: 'general',
    label: 'General',
    subtitle: 'Identity, category, avatar, and workspace visibility.',
  },
  {
    id: 'instructions',
    label: 'Instructions',
    subtitle: 'Define role, mission goal, responsibilities, and operating rules.',
  },
  {
    id: 'knowledge',
    label: 'Knowledge',
    subtitle: 'Connect files, websites, databases, or workspace knowledge.',
  },
  {
    id: 'tools',
    label: 'Tools',
    subtitle: 'Enable external capabilities and configure tool guardrails.',
  },
  {
    id: 'testing',
    label: 'Testing',
    subtitle: 'Run live prompts and inspect reasoning, tool calls, and latency.',
  },
  {
    id: 'publish',
    label: 'Publish',
    subtitle: 'Review readiness across sections and deploy to your workspace.',
  },
];

const CATEGORY_OPTIONS = [
  { value: 'Market Strategy', label: 'Market Strategy' },
  { value: 'Distribution & Operations', label: 'Distribution & Operations' },
  { value: 'Financial Modeling', label: 'Financial Modeling' },
  { value: 'Customer Research', label: 'Customer Research' },
  { value: 'Executive Communications', label: 'Executive Communications' },
  { value: 'Growth Advisory', label: 'Growth Advisory' },
];

const KNOWLEDGE_CONNECTORS: Array<{
  type: AgentKnowledgeType;
  label: string;
  description: string;
  placeholder: string;
  fieldLabel: string;
}> = [
  {
    type: 'files',
    label: 'Upload Files',
    description: 'Markdown, PDF, CSV, or playbook docs',
    placeholder: 'Select files from your computer',
    fieldLabel: 'Document File',
  },
  {
    type: 'website',
    label: 'Website',
    description: 'Crawl public documentation or portals',
    placeholder: 'https://docs.company.com',
    fieldLabel: 'Website URL',
  },
  {
    type: 'database',
    label: 'Database',
    description: 'Connect read-only SQL or warehouse tables',
    placeholder: 'postgres://analytics-ro.internal:5432/growth',
    fieldLabel: 'Connection String / Schema',
  },
  {
    type: 'google-drive',
    label: 'Google Drive',
    description: 'Sync shared pitch decks and folders',
    placeholder: 'Market Expansion Playbooks / Q3 Decks',
    fieldLabel: 'Shared Drive Folder',
  },
  {
    type: 'notion',
    label: 'Notion',
    description: 'Index SOPs, wikis, and product specs',
    placeholder: 'Growth Ops Wiki / Territory Launches',
    fieldLabel: 'Notion Workspace Page',
  },
  {
    type: 'sharepoint',
    label: 'SharePoint',
    description: 'Connect enterprise SharePoint libraries',
    placeholder: 'https://company.sharepoint.com/sites/strategy',
    fieldLabel: 'SharePoint Site URL',
  },
  {
    type: 'api',
    label: 'API',
    description: 'Stream live context from an internal endpoint',
    placeholder: 'https://api.frostatlas.io/v1/context-packs',
    fieldLabel: 'Endpoint URL',
  },
];

interface TestMessage {
  id: string;
  sender: 'user' | 'agent';
  text: string;
  reasoning?: string;
  toolCalls?: string[];
  latency?: string;
  cost?: string;
}

interface AgentBuilderWorkspaceProps {
  initialAgent: Agent | null;
  availableTools?: McpToolConfig[];
  onBack: () => void;
  onSaveAgent: (
    agentData: Omit<Agent, 'id'>,
    existingId?: string,
  ) => Agent;
}

function formatFileSize(bytes?: number): string {
  if (bytes === undefined) return '';
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

function renderSectionNavIcon(id: SectionId) {
  switch (id) {
    case 'general':
      return <Sparkles size={15} strokeWidth={1.75} />;
    case 'instructions':
      return <FileText size={15} strokeWidth={1.75} />;
    case 'knowledge':
      return <Database size={15} strokeWidth={1.75} />;
    case 'tools':
      return <Wrench size={15} strokeWidth={1.75} />;
    case 'testing':
      return <MessageSquare size={15} strokeWidth={1.75} />;
    case 'publish':
      return <Rocket size={15} strokeWidth={1.75} />;
  }
}

function renderKnowledgeIcon(type: AgentKnowledgeType) {
  switch (type) {
    case 'files':
      return <Upload size={16} strokeWidth={1.75} />;
    case 'website':
      return <Globe size={16} strokeWidth={1.75} />;
    case 'database':
      return <Database size={16} strokeWidth={1.75} />;
    case 'google-drive':
      return <HardDrive size={16} strokeWidth={1.75} />;
    case 'notion':
      return <NotebookText size={16} strokeWidth={1.75} />;
    case 'sharepoint':
      return <Cloud size={16} strokeWidth={1.75} />;
    case 'api':
      return <Webhook size={16} strokeWidth={1.75} />;
  }
}

export function AgentBuilderWorkspace({
  initialAgent,
  availableTools,
  onBack,
  onSaveAgent,
}: AgentBuilderWorkspaceProps) {
  const [savedAgentId, setSavedAgentId] = useState<string | undefined>(
    initialAgent?.id,
  );
  const [activeSection, setActiveSection] = useState<SectionId>('general');
  const [status, setStatus] = useState<AgentStatus>(
    initialAgent?.status ?? 'draft',
  );

  // General
  const [name, setName] = useState(initialAgent?.name ?? '');
  const [description, setDescription] = useState(
    initialAgent?.description ?? '',
  );
  const [category, setCategory] = useState(
    initialAgent?.category ?? 'Market Strategy',
  );
  const [visibility, setVisibility] = useState<AgentVisibility>(
    initialAgent?.visibility ?? 'team',
  );
  const [avatarVariant, setAvatarVariant] = useState<number>(
    initialAgent?.avatarVariant ?? 0,
  );
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(
    initialAgent?.avatarUrl,
  );

  // Instructions
  const [role, setRole] = useState(initialAgent?.instructions?.role ?? '');
  const [goal, setGoal] = useState(initialAgent?.instructions?.goal ?? '');
  const [responsibilities, setResponsibilities] = useState<string[]>(
    initialAgent?.instructions?.responsibilities?.length
      ? initialAgent.instructions.responsibilities
      : [''],
  );
  const [rules, setRules] = useState<string[]>(
    initialAgent?.instructions?.rules?.length
      ? initialAgent.instructions.rules
      : [''],
  );

  // Knowledge
  const [knowledgeSources, setKnowledgeSources] = useState<
    AgentKnowledgeSource[]
  >(initialAgent?.knowledgeSources ?? []);
  const [activeConnectorModal, setActiveConnectorModal] =
    useState<AgentKnowledgeType | null>(null);
  const [connectorTitle, setConnectorTitle] = useState('');
  const [connectorDetail, setConnectorDetail] = useState('');
  const [connectorSizeLabel, setConnectorSizeLabel] = useState<
    string | undefined
  >(undefined);
  const [connectorError, setConnectorError] = useState('');

  // Tools
  const [toolSelections, setToolSelections] = useState<AgentToolConfig[]>(
    initialAgent?.tools ?? [],
  );
  const tools = useMemo(
    () => mergeAgentTools(toolSelections, availableTools),
    [toolSelections, availableTools],
  );
  const [toolCategoryFilter, setToolCategoryFilter] = useState<string>('all');
  const [editingToolId, setEditingToolId] = useState<string | null>(null);
  const [toolDraftEnabled, setToolDraftEnabled] = useState(false);
  const [toolDraftScope, setToolDraftScope] = useState('');
  const [toolDraftEndpoint, setToolDraftEndpoint] = useState('');
  const [toolDraftRateLimit, setToolDraftRateLimit] = useState('');
  const [toolDraftSubtools, setToolDraftSubtools] = useState<string[]>([]);
  const [subtoolSearchQuery, setSubtoolSearchQuery] = useState('');

  const toolCategories = useMemo(
    () => ['all', ...Array.from(new Set(tools.map((t) => t.category)))],
    [tools],
  );

  const visibleStudioTools = useMemo(
    () =>
      toolCategoryFilter === 'all'
        ? tools
        : tools.filter((t) => t.category === toolCategoryFilter),
    [tools, toolCategoryFilter],
  );

  // Testing
  const [testMessages, setTestMessages] = useState<TestMessage[]>([]);
  const [testInput, setTestInput] = useState('');
  const [isTestingReply, setIsTestingReply] = useState(false);
  const [hasTested, setHasTested] = useState(false);

  // Workspace UI states
  const [saveNotice, setSaveNotice] = useState('');
  const [validationError, setValidationError] = useState('');
  const [savingAction, setSavingAction] = useState<'draft' | 'publish' | null>(
    null,
  );

  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const knowledgeFileInputRef = useRef<HTMLInputElement | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const enabledTools = useMemo(
    () => tools.filter((tool) => tool.enabled),
    [tools],
  );

  // Section completion evaluation
  const completionMap: Record<SectionId, boolean> = useMemo(() => {
    const hasNameAndDesc =
      name.trim().length > 0 && description.trim().length > 0;
    const hasInstructions =
      role.trim().length > 0 ||
      goal.trim().length > 0 ||
      responsibilities.some((item) => item.trim().length > 0);
    const hasKnowledge = knowledgeSources.length > 0;
    const hasTools = enabledTools.length > 0;
    const hasRunTest = hasTested || testMessages.length > 0;
    const isPublished = status === 'published';

    return {
      general: hasNameAndDesc,
      instructions: hasInstructions,
      knowledge: hasKnowledge,
      tools: hasTools,
      testing: hasRunTest,
      publish: isPublished,
    };
  }, [
    name,
    description,
    role,
    goal,
    responsibilities,
    knowledgeSources.length,
    enabledTools.length,
    hasTested,
    testMessages.length,
    status,
  ]);

  const completedCount = Object.values(completionMap).filter(Boolean).length;
  const completionPercent = Math.round(
    (completedCount / STUDIO_SECTIONS.length) * 100,
  );

  const activeSectionIndex = STUDIO_SECTIONS.findIndex(
    (sec) => sec.id === activeSection,
  );
  const currentSectionMeta = STUDIO_SECTIONS[activeSectionIndex];
  const prevSection =
    activeSectionIndex > 0 ? STUDIO_SECTIONS[activeSectionIndex - 1] : null;
  const nextSection =
    activeSectionIndex < STUDIO_SECTIONS.length - 1
      ? STUDIO_SECTIONS[activeSectionIndex + 1]
      : null;

  // Handlers
  const handleAvatarUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setValidationError('Please upload a PNG, JPG, or WEBP image.');
      return;
    }
    setValidationError('');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatarUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const openKnowledgeModal = (type: AgentKnowledgeType) => {
    setActiveConnectorModal(type);
    setConnectorTitle('');
    setConnectorDetail('');
    setConnectorSizeLabel(undefined);
    setConnectorError('');
  };

  const handleKnowledgeFileSelect = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setConnectorTitle(file.name);
    setConnectorDetail('Uploaded workspace document');
    setConnectorSizeLabel(formatFileSize(file.size));
    setConnectorError('');
  };

  const handleAddKnowledgeSource = (event: FormEvent) => {
    event.preventDefault();
    if (!activeConnectorModal) return;

    const trimmedTitle = connectorTitle.trim();
    const trimmedDetail = connectorDetail.trim();

    if (!trimmedTitle) {
      setConnectorError('Please enter a name or choose a file.');
      return;
    }

    if (activeConnectorModal !== 'files' && !trimmedDetail) {
      setConnectorError('Please enter the connection URL or path.');
      return;
    }

    const nextSource: AgentKnowledgeSource = {
      id: `ks-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      type: activeConnectorModal,
      name: trimmedTitle,
      detail: trimmedDetail || 'Uploaded workspace document',
      sizeLabel: connectorSizeLabel,
    };

    setKnowledgeSources((prev) => [...prev, nextSource]);
    setActiveConnectorModal(null);
  };

  const removeKnowledgeSource = (id: string) => {
    setKnowledgeSources((prev) => prev.filter((item) => item.id !== id));
  };

  const toggleToolEnabled = (toolId: string) => {
    setToolSelections((prev) =>
      mergeAgentTools(prev, availableTools).map((tool) =>
        tool.id === toolId ? { ...tool, enabled: !tool.enabled } : tool,
      ),
    );
  };

  const openToolConfigModal = (tool: AgentToolConfig) => {
    setEditingToolId(tool.id);
    setToolDraftEnabled(tool.enabled);
    setToolDraftScope(tool.scope ?? '');
    setToolDraftEndpoint(tool.endpoint ?? '');
    setToolDraftRateLimit(tool.rateLimit ?? '');
    const availableSubtools = getSubtoolsForMcpTool(tool);
    setToolDraftSubtools(tool.selectedSubtools ?? availableSubtools);
    setSubtoolSearchQuery('');
  };

  const toggleDraftSubtool = (subtool: string) => {
    setToolDraftSubtools((prev) =>
      prev.includes(subtool)
        ? prev.filter((item) => item !== subtool)
        : [...prev, subtool],
    );
  };

  const handleSaveToolConfig = (event: FormEvent) => {
    event.preventDefault();
    if (!editingToolId) return;

    setToolSelections((prev) =>
      mergeAgentTools(prev, availableTools).map((tool) =>
        tool.id === editingToolId
          ? {
              ...tool,
              enabled: toolDraftEnabled,
              scope: toolDraftScope.trim() || tool.scope,
              endpoint: toolDraftEndpoint.trim() || tool.endpoint,
              rateLimit: toolDraftRateLimit.trim() || tool.rateLimit,
              selectedSubtools: toolDraftSubtools,
            }
          : tool,
      ),
    );
    setEditingToolId(null);
  };

  const handleSendTestMessage = (promptOverride?: string) => {
    const content = (promptOverride ?? testInput).trim();
    if (!content || isTestingReply) return;

    const userTurn: TestMessage = {
      id: `test-u-${Date.now()}`,
      sender: 'user',
      text: content,
    };

    setTestMessages((prev) => [...prev, userTurn]);
    if (!promptOverride) setTestInput('');
    setIsTestingReply(true);

    timerRef.current = window.setTimeout(() => {
      const displayName = name.trim() || 'Growth Agent';
      const activeToolNames = enabledTools.map((t) => t.name);
      const sourceNames = knowledgeSources.map((k) => k.name);
      const goalSnippet =
        goal.trim() ||
        description.trim() ||
        'provide structured recommendations tailored to your workspace';

      const replyText = [
        `Here is a structured ${category.toLowerCase()} response from ${displayName}:`,
        `• Objective alignment: ${goalSnippet}`,
        sourceNames.length > 0
          ? `• Knowledge referenced: ${sourceNames.slice(0, 3).join(', ')}`
          : '• Knowledge referenced: Base workspace context',
        activeToolNames.length > 0
          ? `• Tools invoked: ${activeToolNames.join(', ')}`
          : '• Mode: Direct synthesis without external tools',
      ].join('\n');

      const agentTurn: TestMessage = {
        id: `test-a-${Date.now()}`,
        sender: 'agent',
        text: replyText,
      };

      setTestMessages((prev) => [...prev, agentTurn]);
      setIsTestingReply(false);
      setHasTested(true);
    }, 520);
  };

  const buildPayload = (targetStatus: AgentStatus): Omit<Agent, 'id'> => ({
    name: name.trim(),
    description: description.trim(),
    category,
    visibility,
    status: targetStatus,
    avatarVariant,
    avatarUrl,
    instructions: {
      role: role.trim(),
      goal: goal.trim(),
      responsibilities: responsibilities.map((r) => r.trim()).filter(Boolean),
      rules: rules.map((r) => r.trim()).filter(Boolean),
    },
    knowledgeSources,
    tools,
    memory: initialAgent?.memory,
    modelConfig: initialAgent?.modelConfig,
    permissions: initialAgent?.permissions,
  });

  const handleSaveOrPublish = (targetStatus: AgentStatus) => {
    setSaveNotice('');
    if (!name.trim()) {
      setValidationError('Please enter an Agent Name in General before saving.');
      setActiveSection('general');
      return;
    }
    if (!description.trim()) {
      setValidationError(
        'Please enter a short Description in General before saving.',
      );
      setActiveSection('general');
      return;
    }

    setValidationError('');
    setSavingAction(targetStatus === 'published' ? 'publish' : 'draft');

    timerRef.current = window.setTimeout(() => {
      const saved = onSaveAgent(buildPayload(targetStatus), savedAgentId);
      setSavedAgentId(saved.id);
      setStatus(targetStatus);
      setSavingAction(null);
      setSaveNotice(
        targetStatus === 'published'
          ? 'Agent published to workspace.'
          : 'Draft saved.',
      );
    }, 360);
  };

  const samplePromptForCategory = useMemo(() => {
    const lower = `${name} ${category}`.toLowerCase();
    if (lower.includes('distribution')) {
      return 'Map phased dealer rollout hubs across Tier-1 cities';
    }
    if (lower.includes('financial')) {
      return 'Model unit economics and 12-month cash runway';
    }
    if (lower.includes('customer')) {
      return 'Summarize top buyer objections from recent interviews';
    }
    if (lower.includes('executive')) {
      return 'Draft this week’s expansion board brief';
    }
    return 'Plan our South Asia market entry launch';
  }, [name, category]);

  const activeModalConnector = KNOWLEDGE_CONNECTORS.find(
    (c) => c.type === activeConnectorModal,
  );
  const editingTool = tools.find((t) => t.id === editingToolId) ?? null;

  return (
    <section className="flex flex-col gap-[16px] min-h-[calc(100vh-108px)] max-md:min-h-0">
      <div className="sticky top-[60px] z-[20] -mt-[20px] pt-[20px] pb-[4px] -mb-[4px] flex flex-col gap-[10px] bg-[linear-gradient(180deg,#edf2fb_0%,#eef3fc_84%,rgba(238,243,252,0)_100%)] max-md:static max-md:m-0 max-md:p-0 max-md:bg-none">
        {/* Studio Top Bar */}
        <div className="py-[16px] px-[22px] flex items-center justify-between gap-[16px] flex-wrap bg-[var(--bg-surface)] border-0 rounded-[var(--radius-lg)] shadow-[var(--shadow-card)]">
          <div className="flex items-center gap-[10px] min-w-0 flex-1">
            <button
              type="button"
              className="p-0 border-0 bg-transparent text-[var(--text-secondary)] inline-flex items-center justify-center shrink-0 cursor-pointer -ml-1 transition-colors duration-150 hover:text-[var(--text-primary)]"
              onClick={onBack}
              aria-label="Back to Agents"
              title="Back to Agents"
            >
              <ChevronLeft size={21} strokeWidth={1.75} />
            </button>

            <div className="flex items-center gap-[10px] flex-wrap min-w-0">
              <h1 className="m-0 text-[18px] font-semibold tracking-[-0.02em] text-[var(--text-primary)] leading-[1.25]">
                {name.trim() || 'Create Agent'}
              </h1>
              <span
                className={`inline-flex items-center gap-[6px] py-[2px] px-[9px] rounded-[6px] border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)] text-[11.5px] font-medium leading-[1.45] before:content-[''] before:w-[6px] before:h-[6px] before:rounded-full before:shrink-0 ${
                  status === 'published'
                    ? 'before:bg-[#16a34a]'
                    : 'before:bg-[#d97706]'
                }`}
              >
                {status === 'published' ? 'Published' : 'Draft'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-[8px] flex-wrap">
            {saveNotice && (
              <span className="inline-flex items-center gap-[5px] text-[12px] font-medium text-[#15803d] px-[6px]">
                <Check size={13} strokeWidth={2.2} />
                {saveNotice}
              </span>
            )}
            <button
              type="button"
              className={`inline-flex items-center justify-center gap-[6px] min-h-[36px] py-[6px] px-[12px] rounded-[var(--radius-sm)] text-[12px] font-medium leading-none cursor-pointer border whitespace-nowrap border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)] ${
                savingAction === 'draft'
                  ? 'opacity-85 cursor-wait'
                  : 'disabled:bg-[var(--bg-subtle)] disabled:text-[#8c8c94] disabled:border-[var(--border-default)] disabled:cursor-not-allowed'
              }`}
              disabled={savingAction !== null}
              onClick={() => handleSaveOrPublish('draft')}
            >
              {savingAction === 'draft' && (
                <Loader2
                  size={13}
                  strokeWidth={2}
                  className="animate-[btnSpin_0.75s_linear_infinite] shrink-0"
                />
              )}
              Save
            </button>
            <button
              type="button"
              className={`inline-flex items-center justify-center gap-[6px] min-h-[36px] py-[6px] px-[12px] rounded-[var(--radius-sm)] text-[12px] font-medium leading-none cursor-pointer border whitespace-nowrap bg-[var(--accent-primary)] text-[var(--navy-foreground)] border-[var(--accent-primary)] ${
                savingAction === 'publish'
                  ? 'opacity-85 cursor-wait'
                  : 'disabled:bg-[var(--bg-subtle)] disabled:text-[#8c8c94] disabled:border-[var(--border-default)] disabled:cursor-not-allowed'
              }`}
              disabled={savingAction !== null}
              onClick={() => handleSaveOrPublish('published')}
            >
              {savingAction === 'publish' && (
                <Loader2
                  size={13}
                  strokeWidth={2}
                  className="animate-[btnSpin_0.75s_linear_infinite] shrink-0"
                />
              )}
              Publish
            </button>
          </div>
        </div>

        {validationError && (
          <div
            className="flex items-center justify-between gap-[12px] py-[10px] px-[14px] rounded-[var(--radius-md)] bg-[#fef2f2] border border-[#fecaca] text-[#b91c1c] text-[12.5px] font-medium"
            role="alert"
          >
            <span>{validationError}</span>
            <button
              type="button"
              className="inline-flex items-center justify-center w-[32px] h-[32px] rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-muted)] cursor-pointer shrink-0 transition-colors duration-150 hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
              onClick={() => setValidationError('')}
              aria-label="Dismiss error"
            >
              <X size={13} strokeWidth={1.75} />
            </button>
          </div>
        )}
      </div>

      {/* 2-Panel Body */}
      <div className="grid grid-cols-[244px_minmax(0,1fr)] gap-[16px] items-stretch h-[calc(100vh-182px)] min-h-[480px] max-[1024px]:grid-cols-[215px_minmax(0,1fr)] max-[1024px]:h-auto max-[1024px]:min-h-0 max-md:grid-cols-1 max-md:h-auto max-md:min-h-0">
        {/* Left Vertical Navigation */}
        <aside
          className="bg-[var(--bg-surface)] border-0 rounded-[var(--radius-lg)] shadow-[var(--shadow-card)] h-full min-h-0 overflow-y-auto py-[14px] px-[10px] flex flex-col gap-[8px] max-[1024px]:h-auto max-[1024px]:overflow-y-visible max-md:static max-md:h-auto max-md:max-h-none max-md:overflow-y-visible"
          aria-label="Agent configuration steps"
        >
          <div className="flex flex-col gap-[7px] px-[10px] pt-[2px] pb-[10px] border-b border-[var(--border-subtle)]">
            <div
              className="w-full h-[6px] rounded-full bg-[var(--bg-subtle)] overflow-hidden"
              role="progressbar"
              aria-valuenow={completionPercent}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full rounded-full bg-[linear-gradient(90deg,var(--navy)_0%,#0b66e4_100%)] transition-[width] duration-200"
                style={{ width: `${completionPercent}%` }}
              />
            </div>
            <span className="text-[11.5px] font-medium text-[var(--text-muted)]">
              {completionPercent}% configured ({completedCount}/
              {STUDIO_SECTIONS.length})
            </span>
          </div>

          <div className="pt-[2px] px-[10px] pb-[4px] text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
            Configuration
          </div>
          <nav className="flex flex-col gap-[3px]">
            {STUDIO_SECTIONS.map((sec) => {
              const isActive = sec.id === activeSection;
              const isDone = completionMap[sec.id];
              return (
                <button
                  key={sec.id}
                  type="button"
                  className={`w-full flex items-center gap-[10px] py-[9px] px-[10px] border-0 rounded-[var(--radius-sm)] text-[13px] text-left cursor-pointer transition-colors duration-140 ${
                    isActive
                      ? 'bg-[var(--bg-sky-active)] text-[var(--navy)] font-semibold'
                      : 'bg-transparent text-[var(--text-secondary)] font-medium hover:bg-[var(--bg-sidebar)] hover:text-[var(--text-primary)]'
                  }`}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => {
                    setActiveSection(sec.id);
                    setValidationError('');
                  }}
                >
                  <span
                    className={`inline-flex items-center justify-center shrink-0 ${
                      isActive ? 'text-[#0b66e4]' : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {renderSectionNavIcon(sec.id)}
                  </span>
                  <span className="flex-1 min-w-0">{sec.label}</span>
                  <span
                    className={`w-[18px] h-[18px] rounded-full inline-flex items-center justify-center shrink-0 ${
                      isDone
                        ? 'bg-[#eafaf1] text-[#16a34a]'
                        : 'text-[var(--border-strong)]'
                    }`}
                    title={isDone ? 'Completed' : 'Pending'}
                  >
                    {isDone ? (
                      <Check size={11} strokeWidth={2.5} />
                    ) : (
                      <Circle size={11} strokeWidth={1.75} />
                    )}
                  </span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Center Focused Section Page */}
        <div className="bg-[var(--bg-surface)] border-0 rounded-[var(--radius-lg)] shadow-[var(--shadow-card)] flex flex-col h-full min-h-0 min-w-0 overflow-hidden max-[1024px]:h-auto max-[1024px]:overflow-y-visible max-md:static max-md:h-auto max-md:max-h-none max-md:overflow-y-visible">
          <div className="pt-[24px] px-[28px] pb-[18px] border-b border-[var(--border-subtle)] shrink-0 max-md:px-[18px]">
            <h2 className="m-0 text-[17px] font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
              {currentSectionMeta.label}
            </h2>
            <p className="mt-[4px] mx-0 mb-0 text-[12.5px] text-[var(--text-muted)]">
              {currentSectionMeta.subtitle}
            </p>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto py-[26px] px-[28px] max-[1024px]:h-auto max-[1024px]:overflow-y-visible max-md:static max-md:h-auto max-md:max-h-none max-md:overflow-y-visible max-md:px-[18px]">
            {/* 1. GENERAL */}
            {activeSection === 'general' && (
              <div className="flex flex-col gap-[24px]">
                <div className="flex flex-col gap-[6px]">
                  <label
                    className="text-[13px] font-medium text-[var(--text-primary)]"
                    htmlFor="studio-agent-name"
                  >
                    Agent Name
                  </label>
                  <div className="relative flex items-center">
                    <input
                      id="studio-agent-name"
                      type="text"
                      className="w-full py-[10px] pr-[32px] pl-[2px] border-0 border-b-[1.5px] border-b-[var(--border-default)] rounded-none bg-transparent text-[var(--text-primary)] text-[15px] font-medium outline-none transition-[border-color] duration-150 focus:border-b-[#0b66e4] placeholder:text-[oklch(68%_0.025_258)] placeholder:font-normal"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Market Entry Analyst"
                    />
                    {name.trim().length > 0 && (
                      <span
                        className="absolute right-[4px] text-[#16a34a] inline-flex items-center"
                        aria-hidden="true"
                      >
                        <Check size={14} strokeWidth={2.4} />
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-[6px]">
                  <label
                    className="text-[13px] font-medium text-[var(--text-primary)]"
                    htmlFor="studio-agent-desc"
                  >
                    Description
                  </label>
                  <textarea
                    id="studio-agent-desc"
                    className="w-full py-[9px] px-[12px] rounded-[var(--radius-sm)] border border-[var(--border-default)] text-[var(--text-primary)] text-[13.5px] outline-none transition-[border-color] duration-150 focus:border-[var(--brand)] placeholder:text-[oklch(68%_0.025_258)] min-h-[88px] resize-y leading-[1.5] bg-[var(--bg-sidebar)]"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Researches regional demand, competitor presence, and launch readiness..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-[20px] items-start max-md:grid-cols-1 max-md:h-auto max-md:min-h-0">
                  <div className="flex flex-col gap-[6px]">
                    <label className="text-[13px] font-medium text-[var(--text-primary)]">
                      Category
                    </label>
                    <FilterSelect
                      ariaLabel="Agent category"
                      value={category}
                      options={CATEGORY_OPTIONS}
                      className="agent-category-select"
                      onChange={(val) => {
                        setCategory(val);
                      }}
                    />
                  </div>

                  <div className="flex flex-col gap-[6px]">
                    <label className="text-[13px] font-medium text-[var(--text-primary)]">
                      Avatar
                    </label>
                    <input
                      ref={avatarInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarUpload}
                      style={{ display: 'none' }}
                    />
                    <div className="flex items-center justify-between flex-wrap gap-[10px]">
                      <div className="flex items-center gap-[6px]">
                        {[0, 1, 2, 3, 4, 5].map((variantIdx) => (
                          <button
                            key={variantIdx}
                            type="button"
                            className={`p-[2px] rounded-[12px] border-2 bg-transparent cursor-pointer inline-flex items-center justify-center transition-[border-color] duration-140 ${
                              !avatarUrl && avatarVariant === variantIdx
                                ? 'border-[#0b66e4]'
                                : 'border-transparent'
                            }`}
                            onClick={() => {
                              setAvatarUrl(undefined);
                              setAvatarVariant(variantIdx);
                            }}
                            aria-label={`Select avatar style ${variantIdx + 1}`}
                          >
                            <AgentAvatar
                              name=""
                              variant={variantIdx}
                              size={30}
                            />
                          </button>
                        ))}
                      </div>
                      <div className="flex items-center gap-[6px]">
                        <button
                          type="button"
                          className="inline-flex items-center justify-center gap-[6px] min-h-[36px] py-[6px] px-[12px] rounded-[var(--radius-sm)] text-[12px] font-medium leading-none cursor-pointer border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)] whitespace-nowrap"
                          onClick={() => avatarInputRef.current?.click()}
                        >
                          <Upload size={13} strokeWidth={1.75} />
                          {avatarUrl ? 'Change' : 'Upload'}
                        </button>
                        {avatarUrl && (
                          <button
                            type="button"
                            className="inline-flex items-center justify-center gap-[6px] min-h-[36px] py-[6px] px-[12px] rounded-[var(--radius-sm)] text-[12px] font-medium leading-none cursor-pointer border border-transparent bg-transparent text-[var(--text-muted)] whitespace-nowrap"
                            onClick={() => setAvatarUrl(undefined)}
                          >
                            Reset
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-[6px]">
                  <label className="text-[13px] font-medium text-[var(--text-primary)]">
                    Visibility
                  </label>
                  <div className="grid grid-cols-3 gap-[12px] max-md:grid-cols-1 max-md:h-auto max-md:min-h-0">
                    {(
                      [
                        {
                          value: 'private',
                          label: 'Private',
                          desc: 'Only visible to you and workspace admins',
                          icon: <Lock size={15} strokeWidth={1.75} />,
                        },
                        {
                          value: 'team',
                          label: 'Team',
                          desc: 'Available to assigned plans & coaches',
                          icon: <Users size={15} strokeWidth={1.75} />,
                        },
                        {
                          value: 'public',
                          label: 'Public',
                          desc: 'Enabled across all client organizations',
                          icon: <Globe size={15} strokeWidth={1.75} />,
                        },
                      ] as const
                    ).map((option) => {
                      const isActive = visibility === option.value;
                      return (
                        <button
                          key={option.value}
                          type="button"
                          className={`p-[14px] rounded-[var(--radius-md)] border text-left flex flex-col gap-[6px] cursor-pointer transition-colors duration-150 ${
                            isActive
                              ? 'border-[#0b66e4] bg-[#f4f8ff]'
                              : 'border-[var(--border-default)] bg-[var(--bg-surface)] hover:bg-[var(--bg-sidebar)]'
                          }`}
                          onClick={() => {
                            setVisibility(option.value);
                          }}
                        >
                          <div className="flex items-center gap-[7px]">
                            <span
                              className={`inline-flex ${
                                isActive
                                  ? 'text-[#0b66e4]'
                                  : 'text-[var(--text-secondary)]'
                              }`}
                            >
                              {option.icon}
                            </span>
                            <span className="text-[13px] font-semibold text-[var(--text-primary)]">
                              {option.label}
                            </span>
                          </div>
                          <span className="text-[11.5px] text-[var(--text-muted)] leading-[1.4]">
                            {option.desc}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* 2. INSTRUCTIONS */}
            {activeSection === 'instructions' && (
              <div className="flex flex-col gap-[24px]">
                <div className="flex flex-col gap-[6px]">
                  <label
                    className="text-[13px] font-medium text-[var(--text-primary)]"
                    htmlFor="studio-role"
                  >
                    Role
                  </label>
                  <textarea
                    id="studio-role"
                    className="w-full py-[9px] px-[12px] rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)] text-[13.5px] outline-none transition-[border-color] duration-150 focus:border-[var(--brand)] placeholder:text-[oklch(68%_0.025_258)] min-h-[84px] resize-y leading-[1.5]"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder="e.g. Senior Expansion Strategist advising leadership teams on South Asia market entry."
                  />
                </div>

                <div className="flex flex-col gap-[6px]">
                  <label
                    className="text-[13px] font-medium text-[var(--text-primary)]"
                    htmlFor="studio-goal"
                  >
                    Goal
                  </label>
                  <textarea
                    id="studio-goal"
                    className="w-full py-[9px] px-[12px] rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)] text-[13.5px] outline-none transition-[border-color] duration-150 focus:border-[var(--brand)] placeholder:text-[oklch(68%_0.025_258)] min-h-[84px] resize-y leading-[1.5]"
                    value={goal}
                    onChange={(e) => setGoal(e.target.value)}
                    placeholder="e.g. Deliver clear launch plans, distributor shortlists, and risk mitigation tables."
                  />
                </div>

                <DynamicStringList
                  label="Responsibilities"
                  items={responsibilities}
                  onChange={setResponsibilities}
                  placeholder="Assess regional market demand and competitor presence"
                  addLabel="Add Responsibility"
                />

                <DynamicStringList
                  label="Behavioral Rules"
                  items={rules}
                  onChange={setRules}
                  placeholder="Enter an operating rule"
                  placeholders={[
                    'Rule 1: Ground claims in attached knowledge packs',
                    'Rule 2: Flag assumptions and data gaps explicitly',
                    'Rule 3: Keep executive summaries concise',
                  ]}
                  addLabel="Add Rule"
                />
              </div>
            )}

            {/* 3. KNOWLEDGE */}
            {activeSection === 'knowledge' && (
              <div className="flex flex-col gap-[24px]">
                {knowledgeSources.length === 0 ? (
                  <div className="py-[26px] px-[20px] rounded-[var(--radius-md)] border border-dashed border-[var(--border-default)] bg-[var(--bg-sidebar)] flex flex-col items-center text-center gap-[8px]">
                    <div className="w-[40px] h-[40px] rounded-[12px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[#0b66e4] inline-flex items-center justify-center mb-[2px]">
                      <FileText size={20} strokeWidth={1.6} />
                    </div>
                    <h3 className="m-0 text-[14px] font-semibold text-[var(--text-primary)]">
                      No knowledge added yet
                    </h3>
                    <p className="m-0 text-[12.5px] text-[var(--text-muted)]">
                      Upload playbooks or connect an external knowledge source
                      below.
                    </p>
                    <div className="flex items-center gap-[8px] mt-[6px]">
                      <button
                        type="button"
                        className="inline-flex items-center justify-center gap-[6px] min-h-[36px] py-[6px] px-[12px] rounded-[var(--radius-sm)] text-[12px] font-medium leading-none cursor-pointer border border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--navy-foreground)] whitespace-nowrap"
                        onClick={() => openKnowledgeModal('files')}
                      >
                        <Upload size={13} strokeWidth={1.75} />
                        Upload Files
                      </button>
                      <button
                        type="button"
                        className="inline-flex items-center justify-center gap-[6px] min-h-[36px] py-[6px] px-[12px] rounded-[var(--radius-sm)] text-[12px] font-medium leading-none cursor-pointer border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)] whitespace-nowrap"
                        onClick={() => openKnowledgeModal('website')}
                      >
                        <Globe size={13} strokeWidth={1.75} />
                        Connect a Source
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-[8px]">
                    {knowledgeSources.map((src) => (
                      <div
                        key={src.id}
                        className="flex items-center justify-between gap-[12px] py-[12px] px-[14px] rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-sidebar)]"
                      >
                        <div className="flex items-center gap-[11px] min-w-0">
                          <span className="w-[32px] h-[32px] rounded-[8px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[#0b66e4] inline-flex items-center justify-center shrink-0">
                            {renderKnowledgeIcon(src.type)}
                          </span>
                          <div className="min-w-0">
                            <div className="text-[13px] font-semibold text-[var(--text-primary)] whitespace-nowrap overflow-hidden text-ellipsis">
                              {src.name}
                            </div>
                            <div className="text-[11.5px] text-[var(--text-muted)] whitespace-nowrap overflow-hidden text-ellipsis">
                              {src.detail}
                              {src.sizeLabel ? ` · ${src.sizeLabel}` : ''}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          className="inline-flex items-center justify-center w-[32px] h-[32px] rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-muted)] cursor-pointer shrink-0 transition-colors duration-150 hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                          onClick={() => removeKnowledgeSource(src.id)}
                          aria-label={`Remove ${src.name}`}
                          title="Remove source"
                        >
                          <Trash2 size={14} strokeWidth={1.75} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex flex-col gap-[6px]">
                  <label className="text-[13px] font-medium text-[var(--text-primary)]">
                    Choose Knowledge Source
                  </label>
                  <div className="grid grid-cols-3 gap-[12px] max-[1024px]:grid-cols-2 max-md:grid-cols-1 max-md:h-auto max-md:min-h-0">
                    {KNOWLEDGE_CONNECTORS.map((connector) => (
                      <button
                        key={connector.type}
                        type="button"
                        className="p-[16px] rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] text-left flex flex-col gap-[6px] cursor-pointer transition-colors duration-140 hover:border-[#91c0fa] hover:bg-[#f8fbff]"
                        onClick={() => openKnowledgeModal(connector.type)}
                      >
                        <div className="flex items-center justify-between mb-[4px]">
                          <span className="w-[30px] h-[30px] rounded-[8px] bg-[var(--bg-sky-active)] text-[var(--navy)] inline-flex items-center justify-center">
                            {renderKnowledgeIcon(connector.type)}
                          </span>
                          <Plus size={14} strokeWidth={1.9} color="#64748b" />
                        </div>
                        <span className="text-[13px] font-semibold text-[var(--text-primary)]">
                          {connector.label}
                        </span>
                        <span className="text-[11.5px] text-[var(--text-muted)] leading-[1.4]">
                          {connector.description}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 4. TOOLS */}
            {activeSection === 'tools' && (
              <div className="flex flex-col gap-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="w-[220px] max-md:w-full">
                    <FilterSelect
                      ariaLabel="Filter MCP tools by category"
                      value={toolCategoryFilter}
                      options={toolCategories.map((cat) => ({
                        value: cat,
                        label: cat === 'all' ? 'All Categories' : cat,
                      }))}
                      className="agent-category-select"
                      onChange={setToolCategoryFilter}
                    />
                  </div>
                  <span className="text-[12.5px] font-medium text-[var(--text-muted)]">
                    {enabledTools.length} of {tools.length} enabled
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 max-md:grid-cols-1">
                  {visibleStudioTools.map((tool) => (
                    <div
                      key={tool.id}
                      role="button"
                      tabIndex={0}
                      className={`flex cursor-pointer flex-col gap-3.5 rounded-[var(--radius-lg)] border bg-[var(--bg-surface)] p-5 text-left transition-colors duration-140 ${
                        tool.enabled
                          ? 'border-[#0b66e4]'
                          : 'border-[var(--border-default)] hover:border-[#cbd5e1]'
                      }`}
                      onClick={() => openToolConfigModal(tool)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault();
                          openToolConfigModal(tool);
                        }
                      }}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 flex-1 items-center gap-3">
                          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[var(--bg-sky-active)] text-[var(--navy)]">
                            <McpToolIcon
                              toolId={tool.id}
                              category={tool.category}
                            />
                          </span>
                          <div className="flex min-w-0 flex-col gap-[2px]">
                            <span className="truncate text-[14px] font-semibold leading-[1.35] text-[var(--text-primary)]">
                              {tool.name}
                            </span>
                            <div className="flex items-center gap-1.5">
                              <span
                                className={`h-[6px] w-[6px] shrink-0 rounded-full ${
                                  tool.connected
                                    ? 'bg-[#16a34a]'
                                    : 'bg-[#d97706]'
                                }`}
                              />
                              <span className="text-[11.5px] font-medium text-[var(--text-muted)]">
                                {tool.connected ? 'Connected' : 'Setup Pending'}
                              </span>
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          role="switch"
                          aria-checked={tool.enabled}
                          aria-label={`Toggle ${tool.name}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleToolEnabled(tool.id);
                          }}
                          className={`inline-flex h-[22px] w-[40px] shrink-0 cursor-pointer items-center rounded-full border-0 p-[2px] transition-colors duration-150 ${
                            tool.enabled
                              ? 'bg-[var(--navy)]'
                              : 'bg-[var(--border-strong)]'
                          }`}
                        >
                          <span
                            className={`h-[18px] w-[18px] rounded-full bg-white transition-transform duration-150 ${
                              tool.enabled ? 'translate-x-[18px]' : ''
                            }`}
                          />
                        </button>
                      </div>

                      <p className="m-0 text-[12.5px] leading-[1.5] text-[var(--text-secondary)]">
                        {tool.description}
                      </p>

                      <div className="mt-auto flex items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-3 text-[12px] text-[var(--text-muted)]">
                        <span className="truncate">
                          {tool.scope ?? 'Default scope'} ·{' '}
                          {tool.rateLimit ?? 'Standard'}
                        </span>
                        <span className="shrink-0 font-medium text-[var(--text-primary)]">
                          Configure
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 5. TESTING */}
            {activeSection === 'testing' && (
              <div className="flex flex-col gap-[24px]">
                <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-sidebar)] p-[16px] flex flex-col gap-[12px]">
                  <div className="flex flex-wrap gap-[8px]">
                    <button
                      type="button"
                      className="py-[5px] px-[11px] rounded-full border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)] text-[12px] font-medium cursor-pointer hover:border-[#91c0fa] hover:bg-[#f4f8ff] hover:text-[#0b66e4]"
                      onClick={() =>
                        handleSendTestMessage(samplePromptForCategory)
                      }
                    >
                      Try: “{samplePromptForCategory}”
                    </button>
                  </div>

                  <div className="min-h-[170px] max-h-[260px] overflow-y-auto flex flex-col gap-[10px] py-[4px]">
                    {testMessages.length === 0 ? (
                      <div className="m-auto max-w-[340px] text-center text-[12.5px] text-[var(--text-muted)] leading-[1.5]">
                        Send a test prompt to verify instructions, knowledge
                        retrieval, and enabled tools.
                      </div>
                    ) : (
                      testMessages.map((msg) => (
                        <div
                          key={msg.id}
                          className={`py-[10px] px-[14px] rounded-[var(--radius-md)] flex flex-col gap-[4px] max-w-[90%] ${
                            msg.sender === 'user'
                              ? 'self-end bg-[var(--navy)] text-[var(--navy-foreground)]'
                              : 'self-start bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)]'
                          }`}
                        >
                          <div className="text-[11px] font-semibold opacity-[0.78]">
                            {msg.sender === 'user'
                              ? 'You'
                              : name.trim() || 'Agent'}
                          </div>
                          <div className="text-[12.5px] leading-[1.55] whitespace-pre-line">
                            {msg.text}
                          </div>
                        </div>
                      ))
                    )}
                    {isTestingReply && (
                      <div className="py-[10px] px-[14px] rounded-[var(--radius-md)] flex flex-col gap-[4px] max-w-[90%] self-start bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)]">
                        <div className="text-[11px] font-semibold opacity-[0.78]">
                          {name.trim() || 'Agent'}
                        </div>
                        <div className="inline-flex items-center gap-[7px] text-[12.5px] text-[var(--text-muted)]">
                          <Loader2
                            size={13}
                            strokeWidth={2}
                            className="animate-[btnSpin_0.75s_linear_infinite] shrink-0"
                          />
                          Running agent test...
                        </div>
                      </div>
                    )}
                  </div>

                  <form
                    className="flex items-center gap-[8px]"
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleSendTestMessage();
                    }}
                  >
                    <input
                      type="text"
                      className="w-full py-[9px] px-[12px] rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)] text-[13.5px] outline-none transition-[border-color] duration-150 focus:border-[var(--brand)] placeholder:text-[oklch(68%_0.025_258)]"
                      value={testInput}
                      onChange={(e) => setTestInput(e.target.value)}
                      placeholder="Type message..."
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-[6px] min-h-[36px] py-[8px] px-[14px] rounded-[var(--radius-md)] text-[13px] font-medium leading-none cursor-pointer border border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--navy-foreground)] whitespace-nowrap disabled:bg-[var(--bg-subtle)] disabled:text-[#8c8c94] disabled:border-[var(--border-default)] disabled:cursor-not-allowed"
                      disabled={!testInput.trim() || isTestingReply}
                    >
                      <Send size={14} strokeWidth={1.75} />
                      Send
                    </button>
                  </form>
                </div>
              </div>
            )}

            {/* 6. PUBLISH */}
            {activeSection === 'publish' && (
              <div className="flex flex-col gap-[24px]">
                <div className="flex flex-col border border-[var(--border-subtle)] rounded-[var(--radius-md)] overflow-hidden">
                  {STUDIO_SECTIONS.filter((s) => s.id !== 'publish').map(
                    (sec) => {
                      const done = completionMap[sec.id];
                      return (
                        <button
                          key={sec.id}
                          type="button"
                          className="flex items-center justify-between gap-[12px] py-[11px] px-[14px] border-0 border-b border-b-[var(--border-subtle)] last:border-b-0 bg-[var(--bg-surface)] cursor-pointer text-left hover:bg-[var(--bg-sidebar)]"
                          onClick={() => setActiveSection(sec.id)}
                        >
                          <div className="flex items-center gap-[10px]">
                            <span
                              className={`w-[18px] h-[18px] rounded-full inline-flex items-center justify-center shrink-0 ${
                                done
                                  ? 'bg-[#eafaf1] text-[#16a34a]'
                                  : 'text-[var(--border-strong)]'
                              }`}
                            >
                              {done ? (
                                <Check size={11} strokeWidth={2.5} />
                              ) : (
                                <Circle size={11} strokeWidth={1.75} />
                              )}
                            </span>
                            <span className="text-[13px] font-medium text-[var(--text-primary)]">
                              {sec.label}
                            </span>
                          </div>
                          <span className="text-[11.5px] text-[var(--text-muted)]">
                            {done ? 'Ready' : 'Optional / Incomplete'}
                          </span>
                        </button>
                      );
                    },
                  )}
                </div>

                <div className="p-[18px] rounded-[var(--radius-md)] bg-[linear-gradient(180deg,#f4f8ff_0%,#ffffff_100%)] border border-[#dbe7fb] flex items-center justify-between gap-[16px] flex-wrap">
                  <div>
                    <h3 className="m-0 text-[14.5px] font-semibold text-[var(--text-primary)]">
                      Ready to deploy {name.trim() || 'this agent'}?
                    </h3>
                    <p className="mt-[4px] mx-0 mb-0 text-[12.5px] text-[var(--text-secondary)]">
                      Visibility: <strong>{visibility}</strong> ·{' '}
                      {knowledgeSources.length} knowledge source(s) ·{' '}
                      {enabledTools.length} tool(s) enabled.
                    </p>
                  </div>
                  <div className="flex items-center gap-[8px]">
                    <button
                      type="button"
                      className="inline-flex items-center justify-center gap-[6px] min-h-[36px] py-[8px] px-[14px] rounded-[var(--radius-md)] text-[13px] font-medium leading-none cursor-pointer border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)] whitespace-nowrap disabled:bg-[var(--bg-subtle)] disabled:text-[#8c8c94] disabled:border-[var(--border-default)] disabled:cursor-not-allowed"
                      disabled={savingAction !== null}
                      onClick={() => handleSaveOrPublish('draft')}
                    >
                      Save Draft
                    </button>
                    <button
                      type="button"
                      className="inline-flex items-center justify-center gap-[6px] min-h-[36px] py-[8px] px-[14px] rounded-[var(--radius-md)] text-[13px] font-medium leading-none cursor-pointer border border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--navy-foreground)] whitespace-nowrap disabled:bg-[var(--bg-subtle)] disabled:text-[#8c8c94] disabled:border-[var(--border-default)] disabled:cursor-not-allowed"
                      disabled={savingAction !== null}
                      onClick={() => handleSaveOrPublish('published')}
                    >
                      <Rocket size={14} strokeWidth={1.75} />
                      Publish Agent
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Section Step Footer */}
          <div className="py-[14px] px-[28px] border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center justify-between gap-[12px] shrink-0 max-md:px-[18px]">
            {prevSection ? (
              <button
                type="button"
                className="inline-flex items-center justify-center gap-[6px] min-h-[36px] py-[6px] px-[12px] rounded-[var(--radius-sm)] text-[12px] font-medium leading-none cursor-pointer border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)] whitespace-nowrap"
                onClick={() => setActiveSection(prevSection.id)}
              >
                <ChevronLeft size={14} strokeWidth={1.75} />
                {prevSection.label}
              </button>
            ) : (
              <span />
            )}

            {nextSection && (
              <button
                type="button"
                className="inline-flex items-center justify-center gap-[6px] min-h-[36px] py-[6px] px-[12px] rounded-[var(--radius-sm)] text-[12px] font-medium leading-none cursor-pointer border border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--navy-foreground)] whitespace-nowrap"
                onClick={() => setActiveSection(nextSection.id)}
              >
                Next: {nextSection.label}
                <ArrowRight size={14} strokeWidth={1.75} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Knowledge Source Modal */}
      {activeModalConnector && (
        <div
          className="fixed inset-0 bg-[oklch(20%_0.04_255/0.28)] z-[60] flex items-center justify-center p-[20px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="knowledge-modal-title"
          onClick={() => setActiveConnectorModal(null)}
        >
          <div
            className="w-full max-w-[780px] bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-[var(--radius-lg)] shadow-[var(--shadow-popover)] overflow-hidden animate-[confirmPop_0.16s_ease-out]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-[12px] py-[18px] px-[22px] border-b border-[var(--border-subtle)]">
              <h2
                id="knowledge-modal-title"
                className="m-0 text-[15.5px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]"
              >
                Add {activeModalConnector.label}
              </h2>
              <button
                type="button"
                className="inline-flex items-center justify-center w-[32px] h-[32px] rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-muted)] cursor-pointer shrink-0 transition-colors duration-150 hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                onClick={() => setActiveConnectorModal(null)}
                aria-label="Close modal"
              >
                <X size={15} strokeWidth={1.75} />
              </button>
            </div>

            <form onSubmit={handleAddKnowledgeSource}>
              <div className="py-[18px] px-[22px] flex flex-col gap-[14px]">
                {activeModalConnector.type === 'files' && (
                  <div className="flex flex-col gap-[6px]">
                    <label className="text-[13px] font-medium text-[var(--text-primary)]">
                      Select File
                    </label>
                    <input
                      ref={knowledgeFileInputRef}
                      type="file"
                      accept=".md,.pdf,.txt,.csv,.docx"
                      onChange={handleKnowledgeFileSelect}
                      style={{ display: 'none' }}
                    />
                    <button
                      type="button"
                      className="inline-flex items-center justify-center gap-[6px] min-h-[36px] py-[8px] px-[14px] rounded-[var(--radius-md)] text-[13px] font-medium leading-none cursor-pointer border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)] whitespace-nowrap"
                      onClick={() => knowledgeFileInputRef.current?.click()}
                    >
                      <Upload size={14} strokeWidth={1.75} />
                      {connectorTitle || 'Choose local file (.md, .pdf, .csv)'}
                    </button>
                  </div>
                )}

                <div className="flex flex-col gap-[6px]">
                  <label
                    className="text-[13px] font-medium text-[var(--text-primary)]"
                    htmlFor="knowledge-source-name"
                  >
                    Source Label
                  </label>
                  <input
                    id="knowledge-source-name"
                    type="text"
                    className="w-full py-[9px] px-[12px] rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)] text-[13.5px] outline-none transition-[border-color] duration-150 focus:border-[var(--brand)] placeholder:text-[oklch(68%_0.025_258)]"
                    value={connectorTitle}
                    onChange={(e) => setConnectorTitle(e.target.value)}
                    placeholder={`e.g. ${activeModalConnector.label} Playbook`}
                  />
                </div>

                {activeModalConnector.type !== 'files' && (
                  <div className="flex flex-col gap-[6px]">
                    <label
                      className="text-[13px] font-medium text-[var(--text-primary)]"
                      htmlFor="knowledge-source-detail"
                    >
                      {activeModalConnector.fieldLabel}
                    </label>
                    <input
                      id="knowledge-source-detail"
                      type="text"
                      className="w-full py-[9px] px-[12px] rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)] text-[13.5px] outline-none transition-[border-color] duration-150 focus:border-[var(--brand)] placeholder:text-[oklch(68%_0.025_258)]"
                      value={connectorDetail}
                      onChange={(e) => setConnectorDetail(e.target.value)}
                      placeholder={activeModalConnector.placeholder}
                    />
                  </div>
                )}

                {connectorError && (
                  <p className="m-0 text-[12.5px] text-[#b91c1c]">
                    {connectorError}
                  </p>
                )}
              </div>

              <div className="py-[14px] px-[22px] border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center justify-end gap-[10px]">
                <button
                  type="button"
                  className="inline-flex items-center justify-center gap-[6px] min-h-[36px] py-[8px] px-[14px] rounded-[var(--radius-md)] text-[13px] font-medium leading-none cursor-pointer border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)] whitespace-nowrap"
                  onClick={() => setActiveConnectorModal(null)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-[6px] min-h-[36px] py-[8px] px-[14px] rounded-[var(--radius-md)] text-[13px] font-medium leading-none cursor-pointer border border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--navy-foreground)] whitespace-nowrap"
                >
                  Add Knowledge
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Tool Configuration Modal */}
      {editingTool && (
        <div
          className="fixed inset-0 bg-[oklch(20%_0.04_255/0.28)] z-[60] flex items-center justify-center p-[20px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="tool-modal-title"
          onClick={() => setEditingToolId(null)}
        >
          <div
            className="w-full max-w-[780px] bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-[var(--radius-lg)] shadow-[var(--shadow-popover)] overflow-hidden animate-[confirmPop_0.16s_ease-out]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-[12px] py-[18px] px-[22px] border-b border-[var(--border-subtle)]">
              <h2
                id="tool-modal-title"
                className="m-0 text-[15.5px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]"
              >
                Configure {editingTool.name}
              </h2>
              <button
                type="button"
                className="inline-flex items-center justify-center w-[32px] h-[32px] rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-muted)] cursor-pointer shrink-0 transition-colors duration-150 hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                onClick={() => setEditingToolId(null)}
                aria-label="Close modal"
              >
                <X size={15} strokeWidth={1.75} />
              </button>
            </div>

            <form onSubmit={handleSaveToolConfig}>
              <div className="grid grid-cols-2 gap-6 py-[20px] px-[22px] max-md:grid-cols-1">
                {/* Left: Server & Limits */}
                <div className="flex flex-col gap-[14px]">
                  <div className="py-[14px] px-[16px] rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-sidebar)]">
                    <div className="flex flex-col gap-[2px] min-w-0">
                      <span className="text-[13px] font-semibold text-[var(--text-primary)]">
                        Enable {editingTool.name}
                      </span>
                      <span className="text-[12px] text-[var(--text-muted)] leading-[1.45]">
                        {editingTool.description}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-[6px]">
                    <label
                      className="text-[13px] font-medium text-[var(--text-primary)]"
                      htmlFor="tool-scope-input"
                    >
                      Access Scope / Channel
                    </label>
                    <input
                      id="tool-scope-input"
                      type="text"
                      readOnly
                      className="w-full py-[9px] px-[12px] rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-sidebar)] text-[var(--text-secondary)] text-[13.5px] outline-none cursor-default"
                      value={toolDraftScope}
                    />
                  </div>

                  <div className="flex flex-col gap-[6px]">
                    <label
                      className="text-[13px] font-medium text-[var(--text-primary)]"
                      htmlFor="tool-endpoint-input"
                    >
                      Endpoint
                    </label>
                    <input
                      id="tool-endpoint-input"
                      type="text"
                      readOnly
                      className="w-full py-[9px] px-[12px] rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-sidebar)] text-[var(--text-secondary)] text-[13.5px] outline-none cursor-default"
                      value={toolDraftEndpoint}
                    />
                  </div>

                  <div className="flex flex-col gap-[6px]">
                    <label
                      className="text-[13px] font-medium text-[var(--text-primary)]"
                      htmlFor="tool-rate-input"
                    >
                      Rate Limit
                    </label>
                    <input
                      id="tool-rate-input"
                      type="text"
                      readOnly
                      className="w-full py-[9px] px-[12px] rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-sidebar)] text-[var(--text-secondary)] text-[13.5px] outline-none cursor-default"
                      value={toolDraftRateLimit}
                    />
                  </div>
                </div>

                {/* Right: Searchable Subtools List */}
                {(() => {
                  const availableSubtools = getSubtoolsForMcpTool(editingTool);
                  const normalizedSubQuery = subtoolSearchQuery
                    .trim()
                    .toLowerCase();
                  const filteredSubtools = normalizedSubQuery
                    ? availableSubtools.filter((sub) =>
                        sub.toLowerCase().includes(normalizedSubQuery),
                      )
                    : availableSubtools;

                  return (
                    <div className="flex flex-col gap-[10px]">
                      <SearchInput
                        id="subtools-search"
                        value={subtoolSearchQuery}
                        onChange={setSubtoolSearchQuery}
                        placeholder="Search subtools..."
                        variant="header"
                      />

                      <div className="max-h-[250px] flex-1 overflow-y-auto divide-y divide-[var(--border-subtle)] rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)]">
                        {filteredSubtools.length === 0 ? (
                          <div className="px-3.5 py-6 text-center text-[12.5px] text-[var(--text-muted)]">
                            No matching subtools found.
                          </div>
                        ) : (
                          filteredSubtools.map((subtool) => {
                            const selected =
                              toolDraftSubtools.includes(subtool);
                            return (
                              <label
                                key={subtool}
                                className="flex min-h-[38px] cursor-pointer items-center gap-3 px-3.5 py-2 text-[13px] font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-sidebar)]"
                              >
                                <input
                                  type="checkbox"
                                  checked={selected}
                                  onChange={() => toggleDraftSubtool(subtool)}
                                  className="h-[15px] w-[15px] shrink-0 cursor-pointer accent-[var(--navy)]"
                                />
                                <span className="min-w-0 flex-1 truncate">
                                  {subtool}
                                </span>
                              </label>
                            );
                          })
                        )}
                      </div>
                    </div>
                  );
                })()}
              </div>

              <div className="py-[14px] px-[22px] border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center justify-end gap-[10px]">
                <button
                  type="button"
                  className="inline-flex items-center justify-center gap-[6px] min-h-[36px] py-[8px] px-[14px] rounded-[var(--radius-md)] text-[13px] font-medium leading-none cursor-pointer border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)] whitespace-nowrap"
                  onClick={() => setEditingToolId(null)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-[6px] min-h-[36px] py-[8px] px-[14px] rounded-[var(--radius-md)] text-[13px] font-medium leading-none cursor-pointer border border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--navy-foreground)] whitespace-nowrap"
                >
                  Save Tool
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
