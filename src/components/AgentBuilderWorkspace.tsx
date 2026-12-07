import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from 'react';
import {
  ArrowRight,
  Brain,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  Circle,
  Cloud,
  Cpu,
  Database,
  FileText,
  Globe,
  HardDrive,
  Loader2,
  Lock,
  Mail,
  MessageSquare,
  NotebookText,
  Plug,
  Plus,
  Rocket,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Terminal,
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
  AgentMemoryConfig,
  AgentModelConfig,
  AgentPermissionsConfig,
  AgentStatus,
  AgentToolConfig,
  AgentVisibility,
} from '../types';
import { AgentAvatar } from './AgentAvatar';
import { DynamicStringList } from './DynamicStringList';
import { FilterSelect } from './FilterSelect';

type SectionId =
  | 'general'
  | 'instructions'
  | 'knowledge'
  | 'tools'
  | 'memory'
  | 'model'
  | 'permissions'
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
    id: 'memory',
    label: 'Memory',
    subtitle: 'Control conversation recall, user preferences, and retention.',
  },
  {
    id: 'model',
    label: 'Model',
    subtitle: 'Select the foundation model, temperature, and reasoning depth.',
  },
  {
    id: 'permissions',
    label: 'Permissions',
    subtitle: 'Manage workspace access roles, data scope, and audit safety.',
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

const RETENTION_OPTIONS: Array<{
  value: AgentMemoryConfig['retentionDays'];
  label: string;
}> = [
  { value: '7', label: '7 Days' },
  { value: '30', label: '30 Days' },
  { value: '90', label: '90 Days' },
  { value: 'unlimited', label: 'Unlimited' },
];

const MODEL_CATALOG = [
  {
    id: 'GPT-6',
    name: 'GPT-6',
    badge: 'Recommended',
    summary: 'Flagship reasoning and multi-step planning.',
    baseCost: 0.002,
    baseLatency: 0.9,
  },
  {
    id: 'GPT-5.4',
    name: 'GPT-5.4',
    badge: 'Fast',
    summary: 'Low-latency synthesis for structured workflows.',
    baseCost: 0.001,
    baseLatency: 0.6,
  },
  {
    id: 'Claude Sonnet 4.6',
    name: 'Claude Sonnet 4.6',
    badge: 'Balanced',
    summary: 'Strong long-context writing and policy adherence.',
    baseCost: 0.0025,
    baseLatency: 1.0,
  },
  {
    id: 'Gemini 2.5 Pro',
    name: 'Gemini 2.5 Pro',
    badge: 'Deep Context',
    summary: 'High-volume document & multi-source research.',
    baseCost: 0.0018,
    baseLatency: 0.85,
  },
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

const DEFAULT_TOOLS: AgentToolConfig[] = [
  {
    id: 'google-search',
    name: 'Google Search',
    description: 'Search live regional news, regulations, and competitor listings.',
    enabled: false,
    endpoint: 'https://www.googleapis.com/customsearch/v1',
    scope: 'Public web & market filings',
    rateLimit: '30 req/min',
  },
  {
    id: 'weather-api',
    name: 'Weather API',
    description: 'Fetch regional weather alerts for field and logistics planning.',
    enabled: false,
    endpoint: 'https://api.open-meteo.com/v1/forecast',
    scope: 'Regional route forecasts',
    rateLimit: '60 req/min',
  },
  {
    id: 'email',
    name: 'Email',
    description: 'Draft and dispatch structured stakeholder summary emails.',
    enabled: false,
    endpoint: 'smtp://notifications.connectedceo.internal',
    scope: 'Approved organization domains',
    rateLimit: '20 emails/hr',
  },
  {
    id: 'slack',
    name: 'Slack',
    description: 'Send action digests and milestone alerts to team channels.',
    enabled: false,
    endpoint: 'https://slack.com/api/chat.postMessage',
    scope: '#expansion-updates',
    rateLimit: '15 msg/hr',
  },
  {
    id: 'github',
    name: 'GitHub',
    description: 'Inspect product specs, release notes, and issue trackers.',
    enabled: false,
    endpoint: 'https://api.github.com/graphql',
    scope: 'Read-only org repositories',
    rateLimit: '40 req/min',
  },
];

const ROLE_ACCESS_OPTIONS = [
  'Workspace Admins',
  'Growth Coaches',
  'Organization Leads',
  'All Team Members',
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

interface ActivityEntry {
  id: string;
  time: string;
  message: string;
  kind: 'config' | 'test' | 'save';
}

interface AgentBuilderWorkspaceProps {
  initialAgent: Agent | null;
  onBack: () => void;
  onSaveAgent: (
    agentData: Omit<Agent, 'id'>,
    existingId?: string,
  ) => Agent;
}

function getNowLabel(): string {
  return new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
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
    case 'memory':
      return <Brain size={15} strokeWidth={1.75} />;
    case 'model':
      return <Cpu size={15} strokeWidth={1.75} />;
    case 'permissions':
      return <ShieldCheck size={15} strokeWidth={1.75} />;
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

function renderToolIcon(toolId: string) {
  switch (toolId) {
    case 'google-search':
      return <Search size={16} strokeWidth={1.75} />;
    case 'weather-api':
      return <Cloud size={16} strokeWidth={1.75} />;
    case 'email':
      return <Mail size={16} strokeWidth={1.75} />;
    case 'slack':
      return <MessageSquare size={16} strokeWidth={1.75} />;
    case 'github':
      return <Terminal size={16} strokeWidth={1.75} />;
    default:
      return <Plug size={16} strokeWidth={1.75} />;
  }
}

function mergeTools(existing?: AgentToolConfig[]): AgentToolConfig[] {
  const byId = new Map((existing ?? []).map((t) => [t.id, t]));
  return DEFAULT_TOOLS.map((base) => {
    const saved = byId.get(base.id);
    return saved ? { ...base, ...saved } : { ...base };
  });
}

export function AgentBuilderWorkspace({
  initialAgent,
  onBack,
  onSaveAgent,
}: AgentBuilderWorkspaceProps) {
  const isEditing = initialAgent !== null;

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
  const [mdFileName, setMdFileName] = useState<string | undefined>(
    initialAgent?.mdFileName,
  );
  const [mdFileSize, setMdFileSize] = useState<number | undefined>(
    initialAgent?.mdFileSize,
  );
  const [mdContent, setMdContent] = useState<string | undefined>(
    initialAgent?.mdContent,
  );
  const [isDraggingMd, setIsDraggingMd] = useState(false);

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
  const [tools, setTools] = useState<AgentToolConfig[]>(() =>
    mergeTools(initialAgent?.tools),
  );
  const [editingToolId, setEditingToolId] = useState<string | null>(null);
  const [toolDraftEnabled, setToolDraftEnabled] = useState(false);
  const [toolDraftScope, setToolDraftScope] = useState('');
  const [toolDraftEndpoint, setToolDraftEndpoint] = useState('');
  const [toolDraftRateLimit, setToolDraftRateLimit] = useState('');

  // Memory
  const [memory, setMemory] = useState<AgentMemoryConfig>(
    initialAgent?.memory ?? {
      rememberConversations: true,
      rememberUserPreferences: true,
      sessionOnly: false,
      retentionDays: '30',
    },
  );

  // Model
  const [modelConfig, setModelConfig] = useState<AgentModelConfig>(
    initialAgent?.modelConfig ?? {
      model: 'GPT-6',
      temperature: 0.4,
      reasoning: 'medium',
      streaming: true,
    },
  );

  // Permissions
  const [permissions, setPermissions] = useState<AgentPermissionsConfig>(
    initialAgent?.permissions ?? {
      allowedRoles: ['Workspace Admins', 'Growth Coaches'],
      dataAccessScope: 'approved-knowledge',
      requireHumanApproval: false,
      auditLogging: true,
    },
  );

  // Testing
  const [testMessages, setTestMessages] = useState<TestMessage[]>([]);
  const [testInput, setTestInput] = useState('');
  const [isTestingReply, setIsTestingReply] = useState(false);
  const [hasTested, setHasTested] = useState(false);
  const [activeLogTab, setActiveLogTab] = useState<
    'reasoning' | 'tools' | 'response'
  >('reasoning');

  // Workspace UI states
  const [saveNotice, setSaveNotice] = useState('');
  const [validationError, setValidationError] = useState('');
  const [savingAction, setSavingAction] = useState<'draft' | 'publish' | null>(
    null,
  );
  const [isActivityOpen, setIsActivityOpen] = useState(false);
  const [activityLogs, setActivityLogs] = useState<ActivityEntry[]>([
    {
      id: 'act-init',
      time: getNowLabel(),
      message: isEditing
        ? `Opened configuration for ${initialAgent?.name}`
        : 'Initialized new agent workspace (Draft)',
      kind: 'config',
    },
  ]);

  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const mdInputRef = useRef<HTMLInputElement | null>(null);
  const knowledgeFileInputRef = useRef<HTMLInputElement | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const pushActivity = (message: string, kind: ActivityEntry['kind'] = 'config') => {
    setActivityLogs((prev) => [
      {
        id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        time: getNowLabel(),
        message,
        kind,
      },
      ...prev.slice(0, 14),
    ]);
  };

  const enabledTools = useMemo(
    () => tools.filter((tool) => tool.enabled),
    [tools],
  );

  const selectedModelMeta =
    MODEL_CATALOG.find((m) => m.id === modelConfig.model) ?? MODEL_CATALOG[0];

  const estimatedCost = useMemo(() => {
    const toolOverhead = enabledTools.length * 0.0003;
    const reasoningMult =
      modelConfig.reasoning === 'high'
        ? 1.4
        : modelConfig.reasoning === 'medium'
          ? 1
          : 0.75;
    const total = (selectedModelMeta.baseCost + toolOverhead) * reasoningMult;
    return `$${total.toFixed(3)}/request`;
  }, [enabledTools.length, modelConfig.reasoning, selectedModelMeta.baseCost]);

  const estimatedLatency = useMemo(() => {
    const toolLatency = enabledTools.length * 0.15;
    const reasoningBump =
      modelConfig.reasoning === 'high'
        ? 0.5
        : modelConfig.reasoning === 'medium'
          ? 0.15
          : 0;
    return `~${(selectedModelMeta.baseLatency + toolLatency + reasoningBump).toFixed(1)}s`;
  }, [enabledTools.length, modelConfig.reasoning, selectedModelMeta.baseLatency]);

  // Section completion evaluation
  const completionMap: Record<SectionId, boolean> = useMemo(() => {
    const hasNameAndDesc =
      name.trim().length > 0 && description.trim().length > 0;
    const hasInstructions =
      role.trim().length > 0 ||
      goal.trim().length > 0 ||
      Boolean(mdFileName) ||
      responsibilities.some((item) => item.trim().length > 0);
    const hasKnowledge = knowledgeSources.length > 0 || Boolean(mdFileName);
    const hasTools = enabledTools.length > 0;
    const hasMemory =
      memory.rememberConversations ||
      memory.rememberUserPreferences ||
      memory.sessionOnly;
    const hasModel = Boolean(modelConfig.model);
    const hasPermissions = permissions.allowedRoles.length > 0;
    const hasRunTest = hasTested || testMessages.length > 0;
    const isPublished = status === 'published';

    return {
      general: hasNameAndDesc,
      instructions: hasInstructions,
      knowledge: hasKnowledge,
      tools: hasTools,
      memory: hasMemory,
      model: hasModel,
      permissions: hasPermissions,
      testing: hasRunTest,
      publish: isPublished,
    };
  }, [
    name,
    description,
    role,
    goal,
    mdFileName,
    responsibilities,
    knowledgeSources.length,
    enabledTools.length,
    memory,
    modelConfig.model,
    permissions.allowedRoles.length,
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
        pushActivity(`Uploaded custom avatar (${file.name})`);
      }
    };
    reader.readAsDataURL(file);
  };

  const processMarkdownFile = (file: File) => {
    if (!file.name.toLowerCase().endsWith('.md')) {
      setValidationError('Please attach a valid .md instruction file.');
      return;
    }
    setValidationError('');
    setMdFileName(file.name);
    setMdFileSize(file.size);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setMdContent(reader.result);
        pushActivity(`Attached playbook file ${file.name}`);
      }
    };
    reader.readAsText(file);
  };

  const handleMdFileDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDraggingMd(false);
    const file = event.dataTransfer.files?.[0];
    if (file) {
      processMarkdownFile(file);
    }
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
    pushActivity(`Added knowledge source: ${trimmedTitle}`);
    setActiveConnectorModal(null);
  };

  const removeKnowledgeSource = (id: string) => {
    const target = knowledgeSources.find((item) => item.id === id);
    setKnowledgeSources((prev) => prev.filter((item) => item.id !== id));
    if (target) {
      pushActivity(`Removed knowledge source: ${target.name}`);
    }
  };

  const openToolConfigModal = (tool: AgentToolConfig) => {
    setEditingToolId(tool.id);
    setToolDraftEnabled(tool.enabled);
    setToolDraftScope(tool.scope ?? '');
    setToolDraftEndpoint(tool.endpoint ?? '');
    setToolDraftRateLimit(tool.rateLimit ?? '');
  };

  const handleSaveToolConfig = (event: FormEvent) => {
    event.preventDefault();
    if (!editingToolId) return;

    const target = tools.find((t) => t.id === editingToolId);
    setTools((prev) =>
      prev.map((tool) =>
        tool.id === editingToolId
          ? {
              ...tool,
              enabled: toolDraftEnabled,
              scope: toolDraftScope.trim() || tool.scope,
              endpoint: toolDraftEndpoint.trim() || tool.endpoint,
              rateLimit: toolDraftRateLimit.trim() || tool.rateLimit,
            }
          : tool,
      ),
    );
    if (target) {
      pushActivity(
        `${toolDraftEnabled ? 'Enabled' : 'Disabled'} tool: ${target.name}`,
      );
    }
    setEditingToolId(null);
  };

  const toggleAllowedRole = (roleName: string) => {
    setPermissions((prev) => {
      const exists = prev.allowedRoles.includes(roleName);
      const nextRoles = exists
        ? prev.allowedRoles.filter((r) => r !== roleName)
        : [...prev.allowedRoles, roleName];
      return { ...prev, allowedRoles: nextRoles };
    });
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

      const toolCalls =
        activeToolNames.length > 0
          ? activeToolNames.map((t) => `${t} -> queried live context`)
          : ['No external tool calls required'];

      const reasoningSummary = `Evaluated "${content}" using ${modelConfig.model} (temp ${modelConfig.temperature.toFixed(1)}, ${modelConfig.reasoning} reasoning)${
        sourceNames.length > 0
          ? ` grounded across ${sourceNames.length} knowledge source(s)`
          : ''
      }.`;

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
        reasoning: reasoningSummary,
        toolCalls,
        latency: estimatedLatency,
        cost: estimatedCost,
      };

      setTestMessages((prev) => [...prev, agentTurn]);
      setIsTestingReply(false);
      setHasTested(true);
      pushActivity(`Executed test prompt (${estimatedLatency})`, 'test');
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
    memory,
    modelConfig,
    permissions,
    mdFileName,
    mdFileSize,
    mdContent,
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
      pushActivity(
        targetStatus === 'published'
          ? `Published ${saved.name}`
          : `Saved draft for ${saved.name}`,
        'save',
      );
    }, 360);
  };

  const latestAgentTestTurn = [...testMessages]
    .reverse()
    .find((m) => m.sender === 'agent');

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

  const liveSampleReply = useMemo(() => {
    const agentLabel = name.trim() || 'your new agent';
    const focus =
      goal.trim() ||
      description.trim() ||
      'help your team structure strategy, milestones, and execution risks.';
    const toolsText =
      enabledTools.length > 0
        ? ` using ${enabledTools
            .slice(0, 2)
            .map((t) => t.name)
            .join(' & ')}`
        : '';
    return `I'd be happy to help as ${agentLabel}. I will focus on ${focus.replace(/\.$/, '')}${toolsText}.`;
  }, [name, goal, description, enabledTools]);

  const activeModalConnector = KNOWLEDGE_CONNECTORS.find(
    (c) => c.type === activeConnectorModal,
  );
  const editingTool = tools.find((t) => t.id === editingToolId) ?? null;

  return (
    <section className="agent-studio-root">
      {/* Studio Top Bar */}
      <div className="agent-studio-header surface-card">
        <div className="agent-studio-header-left">
          <button
            type="button"
            className="back-chevron-btn"
            onClick={onBack}
            aria-label="Back to Agents"
            title="Back to Agents"
          >
            <ChevronLeft size={21} strokeWidth={1.75} />
          </button>

          <div className="agent-studio-title-wrap">
            <div className="agent-studio-title-row">
              <h1 className="agent-studio-title">
                {name.trim() || 'Create Agent'}
              </h1>
              <span
                className={`agent-status-pill ${status === 'published' ? 'published' : 'draft'}`}
              >
                {status === 'published' ? 'Published' : 'Draft'}
              </span>
            </div>

            <div className="agent-studio-progress-row">
              <div
                className="agent-studio-progress-track"
                role="progressbar"
                aria-valuenow={completionPercent}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className="agent-studio-progress-fill"
                  style={{ width: `${completionPercent}%` }}
                />
              </div>
              <span className="agent-studio-progress-label">
                {completionPercent}% configured ({completedCount}/
                {STUDIO_SECTIONS.length})
              </span>
            </div>
          </div>
        </div>

        <div className="agent-studio-header-actions">
          {saveNotice && (
            <span className="agent-studio-save-notice">
              <Check size={13} strokeWidth={2.2} />
              {saveNotice}
            </span>
          )}
          <button
            type="button"
            className={`btn btn-secondary btn-sm ${savingAction === 'draft' ? 'is-loading' : ''}`}
            disabled={savingAction !== null}
            onClick={() => handleSaveOrPublish('draft')}
          >
            {savingAction === 'draft' && (
              <Loader2 size={13} strokeWidth={2} className="btn-spinner" />
            )}
            Save
          </button>
          <button
            type="button"
            className={`btn btn-primary btn-sm ${savingAction === 'publish' ? 'is-loading' : ''}`}
            disabled={savingAction !== null}
            onClick={() => handleSaveOrPublish('published')}
          >
            {savingAction === 'publish' && (
              <Loader2 size={13} strokeWidth={2} className="btn-spinner" />
            )}
            Publish
          </button>
        </div>
      </div>

      {validationError && (
        <div className="agent-studio-alert" role="alert">
          <span>{validationError}</span>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setValidationError('')}
            aria-label="Dismiss error"
          >
            <X size={13} strokeWidth={1.75} />
          </button>
        </div>
      )}

      {/* 3-Panel Body */}
      <div className="agent-studio-grid">
        {/* Left Vertical Navigation */}
        <aside
          className="surface-card agent-studio-sidebar"
          aria-label="Agent configuration steps"
        >
          <div className="agent-studio-nav-heading">Configuration</div>
          <nav className="agent-studio-nav">
            {STUDIO_SECTIONS.map((sec) => {
              const isActive = sec.id === activeSection;
              const isDone = completionMap[sec.id];
              return (
                <button
                  key={sec.id}
                  type="button"
                  className={`agent-studio-nav-item ${isActive ? 'active' : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => {
                    setActiveSection(sec.id);
                    setValidationError('');
                  }}
                >
                  <span className="agent-studio-nav-icon">
                    {renderSectionNavIcon(sec.id)}
                  </span>
                  <span className="agent-studio-nav-label">{sec.label}</span>
                  <span
                    className={`agent-studio-nav-check ${isDone ? 'done' : ''}`}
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
        <div className="surface-card agent-studio-editor">
          <div className="agent-studio-editor-header">
            <h2 className="agent-studio-section-title">
              {currentSectionMeta.label}
            </h2>
            <p className="agent-studio-section-subtitle">
              {currentSectionMeta.subtitle}
            </p>
          </div>

          <div className="agent-studio-editor-body">
            {/* 1. GENERAL */}
            {activeSection === 'general' && (
              <div className="agent-studio-section-fields">
                <div className="form-field">
                  <label className="form-label" htmlFor="studio-agent-name">
                    Agent Name
                  </label>
                  <div className="agent-modern-input-wrap">
                    <input
                      id="studio-agent-name"
                      type="text"
                      className="agent-modern-input"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Market Entry Analyst"
                    />
                    {name.trim().length > 0 && (
                      <span
                        className="agent-input-valid-check"
                        aria-hidden="true"
                      >
                        <Check size={14} strokeWidth={2.4} />
                      </span>
                    )}
                  </div>
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="studio-agent-desc">
                    Description
                  </label>
                  <textarea
                    id="studio-agent-desc"
                    className="form-textarea agent-modern-textarea"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Researches regional demand, competitor presence, and launch readiness..."
                  />
                </div>

                <div className="agent-studio-two-col">
                  <div className="form-field">
                    <label className="form-label">Category</label>
                    <FilterSelect
                      ariaLabel="Agent category"
                      value={category}
                      options={CATEGORY_OPTIONS}
                      onChange={(val) => {
                        setCategory(val);
                        pushActivity(`Category set to ${val}`);
                      }}
                    />
                  </div>

                  <div className="form-field">
                    <label className="form-label">Avatar</label>
                    <input
                      ref={avatarInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarUpload}
                      style={{ display: 'none' }}
                    />
                    <div className="agent-avatar-picker">
                      <div className="agent-avatar-presets">
                        {[0, 1, 2, 3, 4, 5].map((variantIdx) => (
                          <button
                            key={variantIdx}
                            type="button"
                            className={`agent-avatar-preset-btn ${
                              !avatarUrl && avatarVariant === variantIdx
                                ? 'active'
                                : ''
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
                      <div className="agent-avatar-upload-actions">
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => avatarInputRef.current?.click()}
                        >
                          <Upload size={13} strokeWidth={1.75} />
                          {avatarUrl ? 'Change' : 'Upload'}
                        </button>
                        {avatarUrl && (
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            onClick={() => setAvatarUrl(undefined)}
                          >
                            Reset
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="form-field">
                  <label className="form-label">Visibility</label>
                  <div className="agent-choice-cards-3">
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
                    ).map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        className={`agent-choice-card ${visibility === option.value ? 'active' : ''}`}
                        onClick={() => {
                          setVisibility(option.value);
                          pushActivity(`Visibility changed to ${option.label}`);
                        }}
                      >
                        <div className="agent-choice-card-top">
                          <span className="agent-choice-card-icon">
                            {option.icon}
                          </span>
                          <span className="agent-choice-card-title">
                            {option.label}
                          </span>
                        </div>
                        <span className="agent-choice-card-desc">
                          {option.desc}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 2. INSTRUCTIONS */}
            {activeSection === 'instructions' && (
              <div className="agent-studio-section-fields">
                <div className="form-field">
                  <label className="form-label" htmlFor="studio-role">
                    Role
                  </label>
                  <textarea
                    id="studio-role"
                    className="form-textarea"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder="e.g. Senior Expansion Strategist advising leadership teams on South Asia market entry."
                  />
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="studio-goal">
                    Goal
                  </label>
                  <textarea
                    id="studio-goal"
                    className="form-textarea"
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

                <div className="form-field">
                  <label className="form-label">
                    System Playbook File (.md)
                  </label>
                  <input
                    ref={mdInputRef}
                    type="file"
                    accept=".md,text/markdown"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) processMarkdownFile(file);
                    }}
                    style={{ display: 'none' }}
                  />
                  {!mdFileName ? (
                    <div
                      className={`upload-zone ${isDraggingMd ? 'dragging' : ''}`}
                      role="button"
                      tabIndex={0}
                      onClick={() => mdInputRef.current?.click()}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          mdInputRef.current?.click();
                        }
                      }}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDraggingMd(true);
                      }}
                      onDragLeave={() => setIsDraggingMd(false)}
                      onDrop={handleMdFileDrop}
                    >
                      <Upload size={17} strokeWidth={1.75} color="#71717a" />
                      <p className="upload-zone-title">
                        Attach Markdown instruction spec (.md)
                      </p>
                      <p className="upload-zone-subtitle">
                        Optional system prompt or agent playbook
                      </p>
                    </div>
                  ) : (
                    <div className="uploaded-file-card">
                      <div className="uploaded-file-meta">
                        <FileText size={16} strokeWidth={1.75} />
                        <div style={{ minWidth: 0 }}>
                          <div className="uploaded-file-name">{mdFileName}</div>
                          {mdFileSize !== undefined && (
                            <div className="uploaded-file-size">
                              {formatFileSize(mdFileSize)}
                            </div>
                          )}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => {
                          setMdFileName(undefined);
                          setMdFileSize(undefined);
                          setMdContent(undefined);
                        }}
                        aria-label="Remove attached .md file"
                      >
                        <X size={14} strokeWidth={1.75} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 3. KNOWLEDGE */}
            {activeSection === 'knowledge' && (
              <div className="agent-studio-section-fields">
                {knowledgeSources.length === 0 ? (
                  <div className="agent-studio-empty-box">
                    <div className="agent-studio-empty-icon">
                      <FileText size={20} strokeWidth={1.6} />
                    </div>
                    <h3 className="agent-studio-empty-title">
                      No knowledge added yet
                    </h3>
                    <p className="agent-studio-empty-desc">
                      Upload playbooks or connect an external knowledge source
                      below.
                    </p>
                    <div className="agent-studio-empty-actions">
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => openKnowledgeModal('files')}
                      >
                        <Upload size={13} strokeWidth={1.75} />
                        Upload Files
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => openKnowledgeModal('website')}
                      >
                        <Globe size={13} strokeWidth={1.75} />
                        Connect a Source
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="agent-knowledge-list">
                    {knowledgeSources.map((src) => (
                      <div key={src.id} className="agent-knowledge-item">
                        <div className="agent-knowledge-item-left">
                          <span className="agent-knowledge-item-icon">
                            {renderKnowledgeIcon(src.type)}
                          </span>
                          <div className="agent-knowledge-item-copy">
                            <div className="agent-knowledge-item-name">
                              {src.name}
                            </div>
                            <div className="agent-knowledge-item-meta">
                              {src.detail}
                              {src.sizeLabel ? ` · ${src.sizeLabel}` : ''}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          className="icon-btn"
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

                <div className="form-field">
                  <label className="form-label">Choose Knowledge Source</label>
                  <div className="agent-connector-grid">
                    {KNOWLEDGE_CONNECTORS.map((connector) => (
                      <button
                        key={connector.type}
                        type="button"
                        className="agent-connector-card"
                        onClick={() => openKnowledgeModal(connector.type)}
                      >
                        <div className="agent-connector-card-top">
                          <span className="agent-connector-icon">
                            {renderKnowledgeIcon(connector.type)}
                          </span>
                          <Plus size={14} strokeWidth={1.9} color="#64748b" />
                        </div>
                        <span className="agent-connector-title">
                          {connector.label}
                        </span>
                        <span className="agent-connector-desc">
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
              <div className="agent-studio-section-fields">
                <div className="agent-tools-summary-bar">
                  <span className="form-hint">
                    Click any tool card to toggle availability and configure
                    runtime limits.
                  </span>
                  <span className="agent-tools-count-pill">
                    {enabledTools.length} of {tools.length} enabled
                  </span>
                </div>

                <div className="agent-tools-grid">
                  {tools.map((tool) => (
                    <button
                      key={tool.id}
                      type="button"
                      className={`agent-tool-card ${tool.enabled ? 'enabled' : ''}`}
                      onClick={() => openToolConfigModal(tool)}
                    >
                      <div className="agent-tool-card-top">
                        <span className="agent-tool-icon">
                          {renderToolIcon(tool.id)}
                        </span>
                        <span
                          className={`agent-tool-status-pill ${tool.enabled ? 'enabled' : 'disabled'}`}
                        >
                          {tool.enabled ? 'Enabled' : 'Disabled'}
                        </span>
                      </div>
                      <div className="agent-tool-name">{tool.name}</div>
                      <div className="agent-tool-desc">{tool.description}</div>
                      <div className="agent-tool-meta">
                        {tool.enabled
                          ? `${tool.scope ?? 'Default scope'} · ${tool.rateLimit ?? 'Standard'}`
                          : 'Click to configure'}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 5. MEMORY */}
            {activeSection === 'memory' && (
              <div className="agent-studio-section-fields">
                <div className="agent-toggle-list">
                  <div className="agent-toggle-row">
                    <div className="agent-toggle-copy">
                      <span className="agent-toggle-title">
                        Remember Conversations
                      </span>
                      <span className="agent-toggle-desc">
                        Retain thread history across follow-up coaching
                        sessions.
                      </span>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={memory.rememberConversations}
                      className={`agent-switch ${memory.rememberConversations ? 'on' : ''}`}
                      onClick={() => {
                        setMemory((prev) => ({
                          ...prev,
                          rememberConversations: !prev.rememberConversations,
                        }));
                        pushActivity('Updated conversation memory setting');
                      }}
                    >
                      <span className="agent-switch-thumb" />
                    </button>
                  </div>

                  <div className="agent-toggle-row">
                    <div className="agent-toggle-copy">
                      <span className="agent-toggle-title">
                        Remember User Preferences
                      </span>
                      <span className="agent-toggle-desc">
                        Adapt tone, region focus, and formatting automatically.
                      </span>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={memory.rememberUserPreferences}
                      className={`agent-switch ${memory.rememberUserPreferences ? 'on' : ''}`}
                      onClick={() => {
                        setMemory((prev) => ({
                          ...prev,
                          rememberUserPreferences:
                            !prev.rememberUserPreferences,
                        }));
                        pushActivity('Updated user preference memory setting');
                      }}
                    >
                      <span className="agent-switch-thumb" />
                    </button>
                  </div>

                  <div className="agent-toggle-row">
                    <div className="agent-toggle-copy">
                      <span className="agent-toggle-title">Session Only</span>
                      <span className="agent-toggle-desc">
                        Clear temporary memory immediately once the chat closes.
                      </span>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={memory.sessionOnly}
                      className={`agent-switch ${memory.sessionOnly ? 'on' : ''}`}
                      onClick={() => {
                        setMemory((prev) => ({
                          ...prev,
                          sessionOnly: !prev.sessionOnly,
                        }));
                        pushActivity('Updated session-only memory flag');
                      }}
                    >
                      <span className="agent-switch-thumb" />
                    </button>
                  </div>
                </div>

                <div className="form-field">
                  <label className="form-label">Retention Period</label>
                  <div className="agent-retention-grid">
                    {RETENTION_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        disabled={memory.sessionOnly}
                        className={`agent-retention-card ${
                          !memory.sessionOnly &&
                          memory.retentionDays === opt.value
                            ? 'active'
                            : ''
                        }`}
                        onClick={() => {
                          setMemory((prev) => ({
                            ...prev,
                            retentionDays: opt.value,
                          }));
                          pushActivity(`Memory retention set to ${opt.label}`);
                        }}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                  {memory.sessionOnly && (
                    <span className="form-hint">
                      Retention is disabled while Session Only mode is active.
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* 6. MODEL */}
            {activeSection === 'model' && (
              <div className="agent-studio-section-fields">
                <div className="form-field">
                  <label className="form-label">Foundation Model</label>
                  <div className="agent-model-grid">
                    {MODEL_CATALOG.map((item) => {
                      const isSelected = modelConfig.model === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          className={`agent-model-card ${isSelected ? 'active' : ''}`}
                          onClick={() => {
                            setModelConfig((prev) => ({
                              ...prev,
                              model: item.id,
                            }));
                            pushActivity(`Model switched to ${item.name}`);
                          }}
                        >
                          <div className="agent-model-card-top">
                            <span className="agent-model-name">
                              {item.name}
                            </span>
                            <span className="agent-model-badge">
                              {item.badge}
                            </span>
                          </div>
                          <span className="agent-model-summary">
                            {item.summary}
                          </span>
                          <span className="agent-model-cost">
                            ~${item.baseCost.toFixed(3)}/req · {item.baseLatency}
                            s avg
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="form-field">
                  <div className="agent-slider-header">
                    <label
                      className="form-label"
                      htmlFor="studio-temperature-slider"
                    >
                      Temperature
                    </label>
                    <span className="agent-slider-value">
                      {modelConfig.temperature.toFixed(1)}
                    </span>
                  </div>
                  <input
                    id="studio-temperature-slider"
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    className="agent-range-slider"
                    value={modelConfig.temperature}
                    onChange={(e) =>
                      setModelConfig((prev) => ({
                        ...prev,
                        temperature: Number(e.target.value),
                      }))
                    }
                  />
                  <div className="agent-slider-presets">
                    {[
                      { label: 'Precise (0.2)', val: 0.2 },
                      { label: 'Balanced (0.5)', val: 0.5 },
                      { label: 'Creative (0.8)', val: 0.8 },
                    ].map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        className={`agent-preset-pill ${
                          Math.abs(modelConfig.temperature - preset.val) < 0.05
                            ? 'active'
                            : ''
                        }`}
                        onClick={() =>
                          setModelConfig((prev) => ({
                            ...prev,
                            temperature: preset.val,
                          }))
                        }
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="agent-studio-two-col">
                  <div className="form-field">
                    <label className="form-label">Reasoning Depth</label>
                    <div className="segmented-tabs">
                      {(['low', 'medium', 'high'] as const).map((level) => (
                        <button
                          key={level}
                          type="button"
                          className={`segmented-tab ${
                            modelConfig.reasoning === level ? 'active' : ''
                          }`}
                          onClick={() =>
                            setModelConfig((prev) => ({
                              ...prev,
                              reasoning: level,
                            }))
                          }
                        >
                          {level.charAt(0).toUpperCase() + level.slice(1)}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="form-field">
                    <label className="form-label">Response Streaming</label>
                    <div className="agent-toggle-inline">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={modelConfig.streaming}
                        className={`agent-switch ${modelConfig.streaming ? 'on' : ''}`}
                        onClick={() =>
                          setModelConfig((prev) => ({
                            ...prev,
                            streaming: !prev.streaming,
                          }))
                        }
                      >
                        <span className="agent-switch-thumb" />
                      </button>
                      <span className="form-hint">
                        {modelConfig.streaming ? 'Enabled (token stream)' : 'Buffered'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 7. PERMISSIONS */}
            {activeSection === 'permissions' && (
              <div className="agent-studio-section-fields">
                <div className="form-field">
                  <label className="form-label">Allowed Workspace Roles</label>
                  <div className="agent-role-pills">
                    {ROLE_ACCESS_OPTIONS.map((roleName) => {
                      const active = permissions.allowedRoles.includes(roleName);
                      return (
                        <button
                          key={roleName}
                          type="button"
                          className={`agent-role-pill ${active ? 'active' : ''}`}
                          onClick={() => toggleAllowedRole(roleName)}
                        >
                          {active && <Check size={13} strokeWidth={2.2} />}
                          {roleName}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="form-field">
                  <label className="form-label">Data Access Scope</label>
                  <div className="agent-choice-cards-3">
                    {(
                      [
                        {
                          value: 'workspace',
                          label: 'Workspace Only',
                          desc: 'Read only the active project context',
                        },
                        {
                          value: 'approved-knowledge',
                          label: 'Approved Knowledge',
                          desc: 'Use attached playbooks and connected sources',
                        },
                        {
                          value: 'web-and-workspace',
                          label: 'Web & Workspace',
                          desc: 'Combine workspace data with live tools',
                        },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        className={`agent-choice-card ${
                          permissions.dataAccessScope === opt.value
                            ? 'active'
                            : ''
                        }`}
                        onClick={() =>
                          setPermissions((prev) => ({
                            ...prev,
                            dataAccessScope: opt.value,
                          }))
                        }
                      >
                        <span className="agent-choice-card-title">
                          {opt.label}
                        </span>
                        <span className="agent-choice-card-desc">
                          {opt.desc}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="agent-toggle-list">
                  <div className="agent-toggle-row">
                    <div className="agent-toggle-copy">
                      <span className="agent-toggle-title">
                        Human Approval for External Actions
                      </span>
                      <span className="agent-toggle-desc">
                        Require confirmation before sending Slack or Email
                        actions.
                      </span>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={permissions.requireHumanApproval}
                      className={`agent-switch ${permissions.requireHumanApproval ? 'on' : ''}`}
                      onClick={() =>
                        setPermissions((prev) => ({
                          ...prev,
                          requireHumanApproval: !prev.requireHumanApproval,
                        }))
                      }
                    >
                      <span className="agent-switch-thumb" />
                    </button>
                  </div>

                  <div className="agent-toggle-row">
                    <div className="agent-toggle-copy">
                      <span className="agent-toggle-title">
                        Audit &amp; Compliance Logging
                      </span>
                      <span className="agent-toggle-desc">
                        Record tool invocations and citations in admin logs.
                      </span>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={permissions.auditLogging}
                      className={`agent-switch ${permissions.auditLogging ? 'on' : ''}`}
                      onClick={() =>
                        setPermissions((prev) => ({
                          ...prev,
                          auditLogging: !prev.auditLogging,
                        }))
                      }
                    >
                      <span className="agent-switch-thumb" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* 8. TESTING */}
            {activeSection === 'testing' && (
              <div className="agent-studio-section-fields">
                <div className="agent-test-sandbox">
                  <div className="agent-test-prompts">
                    <button
                      type="button"
                      className="agent-preset-pill"
                      onClick={() =>
                        handleSendTestMessage(samplePromptForCategory)
                      }
                    >
                      Try: “{samplePromptForCategory}”
                    </button>
                  </div>

                  <div className="agent-test-thread">
                    {testMessages.length === 0 ? (
                      <div className="agent-test-empty">
                        Send a test prompt to verify instructions, knowledge
                        retrieval, and enabled tools.
                      </div>
                    ) : (
                      testMessages.map((msg) => (
                        <div
                          key={msg.id}
                          className={`agent-test-bubble ${msg.sender}`}
                        >
                          <div className="agent-test-bubble-role">
                            {msg.sender === 'user'
                              ? 'You'
                              : name.trim() || 'Agent'}
                          </div>
                          <div className="agent-test-bubble-text">
                            {msg.text}
                          </div>
                        </div>
                      ))
                    )}
                    {isTestingReply && (
                      <div className="agent-test-bubble agent">
                        <div className="agent-test-bubble-role">
                          {name.trim() || 'Agent'}
                        </div>
                        <div className="agent-test-typing">
                          <Loader2
                            size={13}
                            strokeWidth={2}
                            className="btn-spinner"
                          />
                          Running {modelConfig.model}...
                        </div>
                      </div>
                    )}
                  </div>

                  <form
                    className="agent-test-composer"
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleSendTestMessage();
                    }}
                  >
                    <input
                      type="text"
                      className="form-input"
                      value={testInput}
                      onChange={(e) => setTestInput(e.target.value)}
                      placeholder="Type message..."
                    />
                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={!testInput.trim() || isTestingReply}
                    >
                      <Send size={14} strokeWidth={1.75} />
                      Send
                    </button>
                  </form>
                </div>

                {/* Test Run Logs */}
                <div className="agent-test-logs-card">
                  <div className="agent-test-logs-header">
                    <span className="agent-test-logs-title">Run Logs</span>
                    <div className="segmented-tabs">
                      {(['reasoning', 'tools', 'response'] as const).map(
                        (tab) => (
                          <button
                            key={tab}
                            type="button"
                            className={`segmented-tab ${activeLogTab === tab ? 'active' : ''}`}
                            onClick={() => setActiveLogTab(tab)}
                          >
                            {tab === 'reasoning'
                              ? 'Reasoning'
                              : tab === 'tools'
                                ? 'Tool Calls'
                                : 'Response'}
                          </button>
                        ),
                      )}
                    </div>
                  </div>
                  <div className="agent-test-logs-body">
                    {!latestAgentTestTurn ? (
                      <span className="form-hint">
                        Run a test message above to inspect reasoning, tool
                        invocations, and latency.
                      </span>
                    ) : activeLogTab === 'reasoning' ? (
                      <p className="agent-test-log-text">
                        {latestAgentTestTurn.reasoning}
                      </p>
                    ) : activeLogTab === 'tools' ? (
                      <ul className="agent-test-log-list">
                        {(latestAgentTestTurn.toolCalls ?? []).map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="agent-test-log-text">
                        Latency: {latestAgentTestTurn.latency} · Estimated Cost:{' '}
                        {latestAgentTestTurn.cost} · Streaming:{' '}
                        {modelConfig.streaming ? 'ON' : 'OFF'}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* 9. PUBLISH */}
            {activeSection === 'publish' && (
              <div className="agent-studio-section-fields">
                <div className="agent-publish-checklist">
                  {STUDIO_SECTIONS.filter((s) => s.id !== 'publish').map(
                    (sec) => {
                      const done = completionMap[sec.id];
                      return (
                        <button
                          key={sec.id}
                          type="button"
                          className="agent-publish-check-row"
                          onClick={() => setActiveSection(sec.id)}
                        >
                          <div className="agent-publish-check-left">
                            <span
                              className={`agent-studio-nav-check ${done ? 'done' : ''}`}
                            >
                              {done ? (
                                <Check size={11} strokeWidth={2.5} />
                              ) : (
                                <Circle size={11} strokeWidth={1.75} />
                              )}
                            </span>
                            <span className="agent-publish-check-label">
                              {sec.label}
                            </span>
                          </div>
                          <span className="agent-publish-check-status">
                            {done ? 'Ready' : 'Optional / Incomplete'}
                          </span>
                        </button>
                      );
                    },
                  )}
                </div>

                <div className="agent-publish-summary-card">
                  <div>
                    <h3 className="agent-publish-summary-title">
                      Ready to deploy {name.trim() || 'this agent'}?
                    </h3>
                    <p className="agent-publish-summary-desc">
                      Visibility: <strong>{visibility}</strong> · Model:{' '}
                      <strong>{modelConfig.model}</strong> ·{' '}
                      {knowledgeSources.length} knowledge source(s) ·{' '}
                      {enabledTools.length} tool(s) enabled.
                    </p>
                  </div>
                  <div className="agent-publish-summary-actions">
                    <button
                      type="button"
                      className="btn btn-secondary"
                      disabled={savingAction !== null}
                      onClick={() => handleSaveOrPublish('draft')}
                    >
                      Save Draft
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary"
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
          <div className="agent-studio-editor-footer">
            {prevSection ? (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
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
                className="btn btn-primary btn-sm"
                onClick={() => setActiveSection(nextSection.id)}
              >
                Next: {nextSection.label}
                <ArrowRight size={14} strokeWidth={1.75} />
              </button>
            )}
          </div>
        </div>

        {/* Right Sticky Live Preview */}
        <aside
          className="surface-card agent-studio-preview"
          aria-label="Live agent preview"
        >
          <div className="agent-preview-header">
            <span className="agent-preview-eyebrow">Live Preview</span>
            <span className="agent-preview-live-dot" aria-hidden="true" />
          </div>

          <div className="agent-preview-identity-card">
            <AgentAvatar
              name={name || 'New Agent'}
              variant={avatarVariant}
              avatarUrl={avatarUrl}
              size={44}
            />
            <div className="agent-preview-identity-copy">
              <div className="agent-preview-name">
                {name.trim() || 'Untitled Agent'}
              </div>
              <div className="agent-preview-badges">
                <span className="agent-preview-category-pill">{category}</span>
                <span
                  className={`agent-status-pill ${status === 'published' ? 'published' : 'draft'}`}
                >
                  {status === 'published' ? 'Published' : 'Draft'}
                </span>
              </div>
            </div>
          </div>

          <div className="agent-preview-specs">
            <div className="agent-preview-spec-row">
              <span className="meta-label">Knowledge</span>
              <span className="agent-preview-spec-value">
                {knowledgeSources.length > 0
                  ? `${knowledgeSources.length} Source${knowledgeSources.length === 1 ? '' : 's'}`
                  : mdFileName
                    ? mdFileName
                    : 'None added'}
              </span>
            </div>

            <div className="agent-preview-spec-row">
              <span className="meta-label">Tools</span>
              {enabledTools.length > 0 ? (
                <div className="agent-preview-tool-pills">
                  {enabledTools.map((tool) => (
                    <span key={tool.id} className="agent-name-tag">
                      {tool.name}
                    </span>
                  ))}
                </div>
              ) : (
                <span className="agent-preview-spec-value">
                  No tools enabled
                </span>
              )}
            </div>

            <div className="agent-preview-spec-grid">
              <div className="agent-preview-metric">
                <span className="meta-label">Memory</span>
                <span className="agent-preview-spec-value">
                  {memory.sessionOnly
                    ? 'Session Only'
                    : memory.rememberConversations
                      ? `Enabled (${memory.retentionDays === 'unlimited' ? '∞' : `${memory.retentionDays}d`})`
                      : 'Disabled'}
                </span>
              </div>

              <div className="agent-preview-metric">
                <span className="meta-label">Model</span>
                <span className="agent-preview-spec-value">
                  {modelConfig.model}
                </span>
              </div>

              <div className="agent-preview-metric">
                <span className="meta-label">Estimated Cost</span>
                <span className="agent-preview-spec-value">{estimatedCost}</span>
              </div>

              <div className="agent-preview-metric">
                <span className="meta-label">Latency</span>
                <span className="agent-preview-spec-value">
                  {estimatedLatency}
                </span>
              </div>
            </div>
          </div>

          <div className="agent-preview-conversation">
            <span className="meta-label">Example Conversation</span>
            <div className="agent-preview-chat-box">
              <div className="agent-preview-chat-user">
                <span className="agent-preview-chat-tag">User</span>
                <p>{samplePromptForCategory}</p>
              </div>
              <div className="agent-preview-chat-arrow" aria-hidden="true">
                ↓
              </div>
              <div className="agent-preview-chat-agent">
                <span className="agent-preview-chat-tag">
                  {name.trim() || 'Agent'}
                </span>
                <p>{liveSampleReply}</p>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Collapsible Bottom Activity & Validation Panel */}
      <div className="surface-card agent-studio-activity">
        <button
          type="button"
          className="agent-studio-activity-toggle"
          onClick={() => setIsActivityOpen((prev) => !prev)}
          aria-expanded={isActivityOpen}
        >
          <span>
            Activity &amp; Validation Logs ({activityLogs.length})
          </span>
          {isActivityOpen ? (
            <ChevronDown size={15} strokeWidth={1.75} />
          ) : (
            <ChevronUp size={15} strokeWidth={1.75} />
          )}
        </button>

        {isActivityOpen && (
          <div className="agent-studio-activity-list">
            {activityLogs.map((entry) => (
              <div key={entry.id} className="agent-studio-activity-row">
                <span className="agent-studio-activity-time">{entry.time}</span>
                <span className="agent-studio-activity-msg">
                  {entry.message}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Knowledge Source Modal */}
      {activeModalConnector && (
        <div
          className="confirm-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="knowledge-modal-title"
          onClick={() => setActiveConnectorModal(null)}
        >
          <div className="confirm-card" onClick={(e) => e.stopPropagation()}>
            <div className="confirm-header">
              <h2 id="knowledge-modal-title" className="confirm-title">
                Add {activeModalConnector.label}
              </h2>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setActiveConnectorModal(null)}
                aria-label="Close modal"
              >
                <X size={15} strokeWidth={1.75} />
              </button>
            </div>

            <form onSubmit={handleAddKnowledgeSource}>
              <div className="confirm-body">
                {activeModalConnector.type === 'files' && (
                  <div className="form-field">
                    <label className="form-label">Select File</label>
                    <input
                      ref={knowledgeFileInputRef}
                      type="file"
                      accept=".md,.pdf,.txt,.csv,.docx"
                      onChange={handleKnowledgeFileSelect}
                      style={{ display: 'none' }}
                    />
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => knowledgeFileInputRef.current?.click()}
                    >
                      <Upload size={14} strokeWidth={1.75} />
                      {connectorTitle || 'Choose local file (.md, .pdf, .csv)'}
                    </button>
                  </div>
                )}

                <div className="form-field">
                  <label className="form-label" htmlFor="knowledge-source-name">
                    Source Label
                  </label>
                  <input
                    id="knowledge-source-name"
                    type="text"
                    className="form-input"
                    value={connectorTitle}
                    onChange={(e) => setConnectorTitle(e.target.value)}
                    placeholder={`e.g. ${activeModalConnector.label} Playbook`}
                  />
                </div>

                {activeModalConnector.type !== 'files' && (
                  <div className="form-field">
                    <label
                      className="form-label"
                      htmlFor="knowledge-source-detail"
                    >
                      {activeModalConnector.fieldLabel}
                    </label>
                    <input
                      id="knowledge-source-detail"
                      type="text"
                      className="form-input"
                      value={connectorDetail}
                      onChange={(e) => setConnectorDetail(e.target.value)}
                      placeholder={activeModalConnector.placeholder}
                    />
                  </div>
                )}

                {connectorError && (
                  <p className="form-error">{connectorError}</p>
                )}
              </div>

              <div className="confirm-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setActiveConnectorModal(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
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
          className="confirm-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="tool-modal-title"
          onClick={() => setEditingToolId(null)}
        >
          <div className="confirm-card" onClick={(e) => e.stopPropagation()}>
            <div className="confirm-header">
              <h2 id="tool-modal-title" className="confirm-title">
                Configure {editingTool.name}
              </h2>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setEditingToolId(null)}
                aria-label="Close modal"
              >
                <X size={15} strokeWidth={1.75} />
              </button>
            </div>

            <form onSubmit={handleSaveToolConfig}>
              <div className="confirm-body">
                <div className="agent-toggle-row">
                  <div className="agent-toggle-copy">
                    <span className="agent-toggle-title">
                      Enable {editingTool.name}
                    </span>
                    <span className="agent-toggle-desc">
                      {editingTool.description}
                    </span>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={toolDraftEnabled}
                    className={`agent-switch ${toolDraftEnabled ? 'on' : ''}`}
                    onClick={() => setToolDraftEnabled((prev) => !prev)}
                  >
                    <span className="agent-switch-thumb" />
                  </button>
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="tool-scope-input">
                    Access Scope / Channel
                  </label>
                  <input
                    id="tool-scope-input"
                    type="text"
                    className="form-input"
                    value={toolDraftScope}
                    onChange={(e) => setToolDraftScope(e.target.value)}
                    placeholder="e.g. Approved workspace channels"
                  />
                </div>

                <div className="form-row-2">
                  <div className="form-field">
                    <label
                      className="form-label"
                      htmlFor="tool-endpoint-input"
                    >
                      Endpoint
                    </label>
                    <input
                      id="tool-endpoint-input"
                      type="text"
                      className="form-input"
                      value={toolDraftEndpoint}
                      onChange={(e) => setToolDraftEndpoint(e.target.value)}
                    />
                  </div>

                  <div className="form-field">
                    <label className="form-label" htmlFor="tool-rate-input">
                      Rate Limit
                    </label>
                    <input
                      id="tool-rate-input"
                      type="text"
                      className="form-input"
                      value={toolDraftRateLimit}
                      onChange={(e) => setToolDraftRateLimit(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="confirm-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setEditingToolId(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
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
