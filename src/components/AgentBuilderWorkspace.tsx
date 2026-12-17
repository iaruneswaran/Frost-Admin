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
  AudioLines,
  Check,
  ChevronDown,
  ChevronLeft,
  Cloud,
  Database,
  FileText,
  Globe,
  HardDrive,
  Loader2,
  NotebookText,
  Plus,
  Send,
  Sparkles,
  Trash2,
  Upload,
  Webhook,
  Wrench,
  X,
} from 'lucide-react';
import type {
  Agent,
  AgentKnowledgeSource,
  AgentSkill,
  InstructionSection,
  AgentKnowledgeType,
  AgentStatus,
  AgentToolConfig,
  AgentVisibility,
  McpToolConfig,
} from '../types';
import {
  composeSystemPrompt,
  toInstructionFields,
} from '../utils/agentPrompt';
import type { AgentDraft, BuilderStep } from '../utils/agentDraft';
import { DEFAULT_MARKET_RESEARCH_PROMPT } from '../data/defaultMarketResearchPrompt';
import { getSubtoolsForMcpTool, mergeAgentTools } from '../utils/mcpTools';
import { AgentAvatar } from './AgentAvatar';
import { AgentSkillsSection } from './AgentSkillsSection';
import { AgentTestPanel } from './AgentTestPanel';
import { InstructionSectionsEditor } from './InstructionSectionsEditor';
import { FilterSelect } from './FilterSelect';
import { McpToolIcon } from './McpToolIcon';
import { SearchInput } from './SearchInput';

type SectionId = BuilderStep;

interface NavSectionItem {
  id: SectionId;
  label: string;
}

const STUDIO_SECTIONS: NavSectionItem[] = [
  {
    id: 'general',
    label: 'General',
  },
  {
    id: 'instructions',
    label: 'Instructions',
  },
  {
    id: 'knowledge',
    label: 'Knowledge',
  },
  {
    id: 'tools',
    label: 'Tools',
  },
  {
    id: 'prompt',
    label: 'Prompt',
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
      type: 'notion',
      label: 'Notion',
      description: 'Index SOPs, wikis, and product specs',
      placeholder: 'Growth Ops Wiki / Territory Launches',
      fieldLabel: 'Notion Workspace Page',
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
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

interface InstructionFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}

/** Underlined, auto-growing text field styled like the Agent Name input. */
function InstructionField({
  id,
  label,
  value,
  onChange,
  placeholder,
}: InstructionFieldProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [value]);

  return (
    <div id={`instruction-field-${id}`} className="flex flex-col gap-[6px]">
      <label
        htmlFor={`instruction-input-${id}`}
        className="text-[15px] font-medium text-[var(--text-primary)]"
      >
        {label}
      </label>
      <textarea
        ref={textareaRef}
        id={`instruction-input-${id}`}
        rows={1}
        className="w-full min-h-[32px] resize-none overflow-hidden py-[5px] px-[2px] border-0 border-b-[1.5px] border-b-[var(--border-default)] rounded-none bg-transparent text-[var(--text-primary)] text-[15px] leading-[1.55] outline-none transition-[border-color] duration-150 focus:border-b-[#0b66e4] placeholder:text-[oklch(68%_0.025_258)] placeholder:font-normal"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
    </div>
  );
}

function renderStepIcon(id: SectionId) {
  switch (id) {
    case 'general':
      return <Sparkles size={14} strokeWidth={1.8} />;
    case 'instructions':
      return <FileText size={14} strokeWidth={1.8} />;
    case 'knowledge':
      return <Database size={14} strokeWidth={1.8} />;
    case 'tools':
      return <Wrench size={14} strokeWidth={1.8} />;
    case 'prompt':
      return <FileText size={14} strokeWidth={1.8} />;
  }
}

function renderKnowledgeIcon(type: AgentKnowledgeType) {
  switch (type) {
    case 'files':
      return <FileText size={16} strokeWidth={1.75} className="text-[#dc2626]" />;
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
  const [systemPrompt, setSystemPrompt] = useState(DEFAULT_MARKET_RESEARCH_PROMPT);
  const [aiFlowStarted, setAiFlowStarted] = useState(false);
  const [aiStepCount, setAiStepCount] = useState(1);
  const [aiAnswers, setAiAnswers] = useState({
    audience: '',
    deliverables: '',
    tone: '',
    scope: '',
    sources: '',
    format: '',
    edgeCases: '',
  });
  const [isAdvancingQuestion, setIsAdvancingQuestion] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isStreamingInstructions, setIsStreamingInstructions] = useState(false);
  const streamIntervalRef = useRef<number | null>(null);
  const activeQuestionInputRef = useRef<HTMLInputElement | null>(null);
  const instructionsTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [avatarDropdownOpen, setAvatarDropdownOpen] = useState(false);

  useEffect(() => {
    return () => {
      if (streamIntervalRef.current !== null) {
        window.clearInterval(streamIntervalRef.current);
      }
    };
  }, []);
  const [categoryDropdownOpen, setCategoryDropdownOpen] = useState(false);
  const [typedPlaceholder, setTypedPlaceholder] = useState('');

  useEffect(() => {
    if (activeSection !== 'general') return;
    const examplesByStep: Record<number, string[]> = {
      1: [
        'An agent that researches regional demand and launch readiness.',
        'An agent that tracks competitor pricing and market share.',
      ],
      2: [
        'Executive leadership, strategy analysts, and regional launch teams',
        'Product managers, GTM leads, and sales operations',
      ],
      3: [
        'Market sizing, regulatory checklists, and phased entry plans',
        'Competitor battlecards, TAM/SAM models, and risk matrices',
      ],
      4: [
        'Concise, data-backed, cite sources, flag assumptions clearly',
        'Executive-ready, structured bullets, no unverified claims',
      ],
      5: [
        'Focus on South Asia; prioritize official filings and trade portals',
        'Global coverage with emphasis on EU and APAC regulations',
      ],
      6: [
        'Internal playbooks, government filings, and industry reports',
        'Earnings transcripts, SEC filings, and trade association data',
      ],
      7: [
        'Executive summary first, followed by tables and bullet points',
        '1-page brief with key metrics, risks, and next steps',
      ],
      8: [
        'Flag assumptions clearly and ask for missing details',
        'Note confidence levels and suggest data to firm up estimates',
      ],
    };

    const examples = examplesByStep[aiStepCount] ?? examplesByStep[1];
    let exampleIdx = 0;
    let charIdx = 0;
    let deleting = false;
    let timerId: number;

    const tick = () => {
      const current = examples[exampleIdx];
      if (!deleting) {
        charIdx += 1;
        setTypedPlaceholder(current.slice(0, charIdx));
        if (charIdx >= current.length) {
          deleting = true;
          timerId = window.setTimeout(tick, 1400);
          return;
        }
        timerId = window.setTimeout(tick, 32);
      } else {
        charIdx -= 1;
        setTypedPlaceholder(current.slice(0, charIdx));
        if (charIdx <= 0) {
          deleting = false;
          exampleIdx = (exampleIdx + 1) % examples.length;
          timerId = window.setTimeout(tick, 300);
          return;
        }
        timerId = window.setTimeout(tick, 18);
      }
    };

    timerId = window.setTimeout(tick, 200);
    return () => window.clearTimeout(timerId);
  }, [activeSection, aiStepCount]);

  // General
  const [name, setName] = useState(initialAgent?.name ?? '');
  const [goal, setGoal] = useState(
    'Research a market and build the full context needed to fill the 10-page Market Research Report template.',
  );
  const [responsibilities, setResponsibilities] = useState(
    '- Confirm market, geography, time period, and target organization\n- Collect public evidence via focused web searches\n- Estimate missing figures with clear [S] / [E] provenance tags\n- Ensure all numbers and segments are consistent across every section',
  );
  const [description, setDescription] = useState(
    initialAgent?.description ?? '',
  );
  const [category, setCategory] = useState(
    initialAgent?.category ?? 'Market Strategy',
  );
  const [visibility] = useState<AgentVisibility>(
    initialAgent?.visibility ?? 'team',
  );
  const [avatarVariant, setAvatarVariant] = useState<number>(
    initialAgent?.avatarVariant ?? 0,
  );
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(
    initialAgent?.avatarUrl,
  );

  // Instructions
  const [initialFields] = useState(() =>
    toInstructionFields(initialAgent?.instructions),
  );
  const [role, setRole] = useState(initialFields.role);
  const [agentInstructions, setAgentInstructions] = useState(
    initialFields.agentInstructions,
  );

  useEffect(() => {
    if (activeSection !== 'instructions') return;
    const el = instructionsTextareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.max(260, el.scrollHeight + 4)}px`;
  }, [agentInstructions, activeSection]);
  const [limitations, setLimitations] = useState(initialFields.limitations);
  const [extraSections, setExtraSections] = useState<InstructionSection[]>(
    initialAgent?.instructions?.extraSections ?? [],
  );
  const [skills, setSkills] = useState<AgentSkill[]>(
    initialAgent?.skills ?? [],
  );
  const [isDraggingFiles, setIsDraggingFiles] = useState(false);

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
  const [editingToolId, setEditingToolId] = useState<string | null>(null);
  const [toolDraftEnabled, setToolDraftEnabled] = useState(false);
  const [toolDraftScope, setToolDraftScope] = useState('');
  const [toolDraftEndpoint, setToolDraftEndpoint] = useState('');
  const [toolDraftRateLimit, setToolDraftRateLimit] = useState('');
  const [toolDraftSubtools, setToolDraftSubtools] = useState<string[]>([]);
  const [subtoolSearchQuery, setSubtoolSearchQuery] = useState('');



  // Workspace UI states
  const [saveNotice, setSaveNotice] = useState('');
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    if (!validationError) return;
    const t = window.setTimeout(() => setValidationError(''), 3500);
    return () => window.clearTimeout(t);
  }, [validationError]);
  const [savingAction, setSavingAction] = useState<'draft' | 'publish' | null>(
    null,
  );

  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const knowledgeFileInputRef = useRef<HTMLInputElement | null>(null);
  const promptFileInputRef = useRef<HTMLInputElement | null>(null);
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
    return {
      general: name.trim().length > 0 && description.trim().length > 0,
      instructions: agentInstructions.trim().length > 0,
      knowledge: knowledgeSources.length > 0,
      tools: enabledTools.length > 0,
      prompt: systemPrompt.trim().length > 0,
    };
  }, [
    name,
    description,
    agentInstructions,
    knowledgeSources.length,
    enabledTools.length,
    systemPrompt,
  ]);

  const draft: AgentDraft = useMemo(
    () => ({
      name,
      description,
      category,
      role,
      agentInstructions,
      limitations,
      extraSections,
      skills,
      knowledgeSources,
      enabledTools,
    }),
    [
      name,
      description,
      category,
      role,
      agentInstructions,
      limitations,
      extraSections,
      skills,
      knowledgeSources,
      enabledTools,
    ],
  );

  const completedCount = Object.values(completionMap).filter(Boolean).length;
  const completionPercent = Math.round(
    (completedCount / STUDIO_SECTIONS.length) * 100,
  );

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

  const addUploadedFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const stamp = Date.now();
    const uploaded: AgentKnowledgeSource[] = Array.from(files).map(
      (file, index) => ({
        id: `ks-${stamp}-${index}-${Math.random().toString(36).slice(2, 5)}`,
        type: 'files',
        name: file.name,
        detail: 'Uploaded workspace document',
        sizeLabel: formatFileSize(file.size),
      }),
    );
    setKnowledgeSources((prev) => [...prev, ...uploaded]);
  };

  const handlePromptFilesInput = (event: ChangeEvent<HTMLInputElement>) => {
    addUploadedFiles(event.target.files);
    event.target.value = '';
  };

  const handlePromptFilesDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDraggingFiles(false);
    addUploadedFiles(event.dataTransfer.files);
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

  const buildPayload = (targetStatus: AgentStatus): Omit<Agent, 'id'> => ({
    name: name.trim(),
    description: description.trim(),
    category,
    visibility,
    status: targetStatus,
    updatedAt: new Date().toISOString(),
    avatarVariant,
    avatarUrl,
    instructions: {
      role: role.trim(),
      agentInstructions: agentInstructions.trim(),
      limitations: limitations.trim(),
      extraSections: extraSections
        .map((section) => ({
          ...section,
          title: section.title.trim(),
          content: section.content.trim(),
        }))
        .filter((section) => section.title || section.content),
      systemPrompt: composeSystemPrompt(
        description,
        { role, agentInstructions, limitations },
        extraSections,
      ),
    },
    skills: skills
      .map((skill) => ({
        ...skill,
        title: skill.title.trim(),
        description: skill.description.trim(),
      }))
      .filter((skill) => skill.title),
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
      setSavingAction(null);
      setSaveNotice(
        targetStatus === 'published'
          ? 'Agent published to workspace.'
          : 'Draft saved.',
      );
    }, 360);
  };

  const activeModalConnector = KNOWLEDGE_CONNECTORS.find(
    (c) => c.type === activeConnectorModal,
  );
  const editingTool = tools.find((t) => t.id === editingToolId) ?? null;

  const fileDropZone = (
    <>
      <input
        ref={promptFileInputRef}
        type="file"
        multiple
        accept=".pdf,.doc,.docx,.txt,.md,.csv,.xlsx,.pptx"
        className="hidden"
        onChange={handlePromptFilesInput}
      />
      <div
        role="button"
        tabIndex={0}
        aria-label="Upload files: drag and drop or browse"
        className={`w-full py-[28px] px-[20px] rounded-[var(--radius-md)] border border-dashed flex flex-col items-center justify-center text-center gap-[8px] cursor-pointer transition-colors duration-150 outline-none focus-visible:border-[var(--brand)] ${isDraggingFiles
          ? 'border-[#0b66e4] bg-[#f4f8ff]'
          : 'border-[var(--border-default)] bg-[var(--bg-sidebar)] hover:border-[#91c0fa] hover:bg-[#f8fbff]'
          }`}
        onClick={() => promptFileInputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            promptFileInputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          e.dataTransfer.dropEffect = 'copy';
          if (!isDraggingFiles) setIsDraggingFiles(true);
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            setIsDraggingFiles(false);
          }
        }}
        onDrop={handlePromptFilesDrop}
      >
        <span className="w-[40px] h-[40px] rounded-[12px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[#0b66e4] inline-flex items-center justify-center">
          <Upload size={18} strokeWidth={1.75} />
        </span>
        <span className="text-[13px] font-medium text-[var(--text-primary)]">
          {isDraggingFiles ? (
            'Drop files to upload'
          ) : (
            <>
              Drag and drop files here, or{' '}
              <span className="text-[#0b66e4] underline underline-offset-2">
                browse
              </span>
            </>
          )}
        </span>
        <span className="text-[11.5px] text-[var(--text-muted)]">
          PDF, DOCX, TXT, MD, CSV, XLSX, PPTX
        </span>
      </div>
    </>
  );

  return (
    <section className="flex flex-col gap-[13.5px] min-h-[calc(100vh-108px)] max-md:min-h-0">
      <div className="sticky top-[60px] z-[20] -mt-5 pt-5 flex flex-col gap-[10px] bg-[var(--bg-app,#eef3fc)] max-md:static max-md:m-0 max-md:p-0 max-md:bg-none">
        {/* Studio Top Bar */}
        <div className="flex items-center justify-between gap-[16px] flex-wrap">
          <div className="flex items-center gap-[10px] min-w-0">
            <button
              type="button"
              className="h-[32px] w-[32px] rounded-[8px] p-0 border-0 bg-transparent text-[var(--text-secondary)] inline-flex items-center justify-center shrink-0 cursor-pointer -ml-[8px] transition-colors duration-150 hover:text-[var(--text-primary)]"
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
            </div>
          </div>


          <div className="flex items-start justify-end gap-[8px] flex-wrap self-start">
            {saveNotice && (
              <span className="inline-flex items-center gap-[5px] text-[12px] font-medium text-[#15803d] px-[6px]">
                <Check size={13} strokeWidth={2.2} />
                {saveNotice}
              </span>
            )}
            <button
              type="button"
              className={`inline-flex items-center justify-center gap-[6px] h-[32px] py-0 px-[12px] rounded-[var(--radius-sm)] text-[12px] font-medium leading-none cursor-pointer border whitespace-nowrap border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)] ${savingAction === 'draft'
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
              className={`inline-flex items-center justify-center gap-[6px] h-[32px] py-0 px-[12px] rounded-[var(--radius-sm)] text-[12px] font-medium leading-none cursor-pointer border whitespace-nowrap bg-[var(--accent-primary)] text-[var(--navy-foreground)] border-[var(--accent-primary)] ${savingAction === 'publish'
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
              Publish Agent
            </button>
          </div>
        </div>


        {validationError && (
          <div
            className="fixed bottom-6 right-6 z-[70] flex items-center gap-[12px] py-[11px] px-[14px] rounded-[var(--radius-md)] bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-[var(--shadow-popover)] text-[var(--text-primary)] text-[13px] font-medium animate-[confirmPop_0.16s_ease-out]"
            role="alert"
          >
            <span className="h-[8px] w-[8px] rounded-full bg-[#dc2626] shrink-0" />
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

      {/* Body: configuration · live test chat */}
      <div
        className={`grid gap-[16px] items-stretch h-[calc(100vh-150px)] min-h-[500px] max-[900px]:grid-cols-1 max-[900px]:h-auto max-[900px]:min-h-0 ${activeSection === 'general'
          ? 'grid-cols-1'
          : 'grid-cols-[minmax(0,1fr)_400px] max-[1280px]:grid-cols-[minmax(0,1fr)_360px]'
          }`}
      >
        {/* Center Focused Section Page */}
        <div className="bg-[var(--bg-surface)] border-0 rounded-[var(--radius-lg)] shadow-[var(--shadow-card)] flex flex-col h-full min-h-0 min-w-0 overflow-hidden max-[900px]:h-auto max-[900px]:overflow-y-visible max-md:static max-md:h-auto max-md:max-h-none max-md:overflow-y-visible">
          {/* Step tabs (in place of the section heading) */}
          <nav
            className="flex items-end gap-[4px] px-[16px] max-[1280px]:gap-0 max-[1280px]:px-[8px] border-b border-[var(--border-subtle)] shrink-0 overflow-x-auto max-md:px-[10px]"
            role="tablist"
            aria-label="Agent configuration steps"
          >
            {STUDIO_SECTIONS.map((sec) => {
              const isActive = sec.id === activeSection;
              return (
                <button
                  key={sec.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`relative inline-flex items-center gap-[7px] h-[52px] px-[12px] max-[1280px]:px-[9px] max-[1280px]:gap-[6px] border-0 bg-transparent text-[13.5px] whitespace-nowrap cursor-pointer transition-colors duration-150 after:content-[''] after:absolute after:left-[8px] after:right-[8px] after:bottom-[-1px] after:h-[2px] after:rounded-full ${isActive
                    ? 'text-[var(--navy)] font-semibold after:bg-[var(--navy)]'
                    : 'text-[var(--text-secondary)] font-medium hover:text-[var(--text-primary)] after:bg-transparent hover:after:bg-[var(--border-default)]'
                    }`}
                  onClick={() => {
                    setActiveSection(sec.id);
                    setValidationError('');
                  }}
                >
                  <span
                    className={`inline-flex max-[1280px]:hidden ${isActive ? 'text-[#0b66e4]' : 'text-[var(--text-muted)]'}`}
                  >
                    {renderStepIcon(sec.id)}
                  </span>
                  {sec.label}
                </button>
              );
            })}
            <div className="ml-auto flex items-center gap-[10px] shrink-0 self-center pl-[16px] pr-[4px] max-[1280px]:pl-[8px] max-[1280px]:pr-[8px] max-[1280px]:gap-[8px]">
              <div
                className="w-[96px] h-[6px] rounded-full bg-[var(--bg-subtle)] overflow-hidden max-[1280px]:w-[48px]"
                role="progressbar"
                aria-valuenow={completionPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Configuration progress"
              >
                <div
                  className="h-full rounded-full bg-[linear-gradient(90deg,var(--navy)_0%,#0b66e4_100%)] transition-[width] duration-200"
                  style={{ width: `${completionPercent}%` }}
                />
              </div>
              <span className="text-[12px] font-medium text-[var(--text-muted)] whitespace-nowrap tabular-nums">
                {completionPercent}%
                <span className="max-[1280px]:hidden"> configured</span>
              </span>
            </div>
          </nav>

          <div className="flex-1 min-h-0 overflow-y-auto py-[26px] px-[28px] max-[900px]:h-auto max-[900px]:overflow-y-visible max-md:static max-md:h-auto max-md:max-h-none max-md:overflow-y-visible max-md:px-[18px]">
            {/* 1. GENERAL */}
            {activeSection === 'general' && (
              <div className="flex min-h-full flex-col gap-[24px] animate-[slideFromLeft_0.22s_ease-out]">
                <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] gap-[20px] items-start max-[900px]:grid-cols-1">
                  <div className="flex flex-col gap-[6px]">
                    <label
                      className="text-[15px] font-medium text-[var(--text-primary)]"
                      htmlFor="studio-agent-name"
                    >
                      Agent Name
                    </label>
                    <div className="relative flex items-center">
                      <input
                        id="studio-agent-name"
                        type="text"
                        className="w-full h-[32px] py-0 pr-[32px] pl-[2px] border-0 border-b-[1.5px] border-b-[var(--border-default)] rounded-none bg-transparent text-[var(--text-primary)] text-[15px] font-medium outline-none transition-[border-color] duration-150 focus:border-b-[#0b66e4] placeholder:text-[oklch(68%_0.025_258)] placeholder:font-normal"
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

                  <div className="relative flex flex-col gap-[6px]">
                    <label
                      className="text-[15px] font-medium text-[var(--text-primary)]"
                      htmlFor="studio-agent-category"
                    >
                      Category
                    </label>
                    <button
                      id="studio-agent-category"
                      type="button"
                      aria-label="Agent category"
                      aria-expanded={categoryDropdownOpen}
                      onClick={() => setCategoryDropdownOpen((o) => !o)}
                      className="flex items-center justify-between w-full h-[32px] py-0 pr-[4px] pl-[2px] border-0 border-b-[1.5px] border-b-[var(--border-default)] rounded-none bg-transparent text-[var(--text-primary)] text-[14px] font-medium outline-none transition-[border-color] duration-150 hover:border-b-[#0b66e4] cursor-pointer"
                    >
                      <span className="truncate">{category}</span>
                      <ChevronDown size={15} className="text-[var(--text-muted)] shrink-0" />
                    </button>
                    {categoryDropdownOpen && (
                      <div className="absolute left-0 right-0 top-[62px] z-30 rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-surface)] py-[6px] shadow-[var(--shadow-popover)] flex flex-col">
                        {CATEGORY_OPTIONS.map((opt) => {
                          const isSelected = category === opt.value;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() => {
                                setCategory(opt.value);
                                setCategoryDropdownOpen(false);
                              }}
                              className={`flex items-center justify-between w-full px-[12px] py-[8px] border-0 text-left text-[13.5px] cursor-pointer transition-colors ${isSelected
                                ? 'bg-[#eff6ff] font-medium text-[#0b66e4]'
                                : 'bg-transparent text-[var(--text-primary)] hover:bg-[var(--bg-sidebar)]'
                                }`}
                            >
                              <span>{opt.label}</span>
                              {isSelected && <Check size={14} className="text-[#0b66e4]" />}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col gap-[6px]">
                    <label className="text-[15px] font-medium text-[var(--text-primary)]">
                      Avatar
                    </label>
                    <input
                      ref={avatarInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarUpload}
                      style={{ display: 'none' }}
                    />
                    <div className="flex items-center gap-[10px] h-[32px]">
                      <div className="flex items-center gap-[6px]">
                        {[0, 1, 2, 3, 4, 5].map((variantIdx) => (
                          <button
                            key={variantIdx}
                            type="button"
                            className={`p-[2px] rounded-[12px] border bg-transparent cursor-pointer inline-flex items-center justify-center transition-[border-color] duration-140 ${!avatarUrl && avatarVariant === variantIdx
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
                              size={24}
                            />
                          </button>
                        ))}
                      </div>
                      <div className="flex items-center gap-[6px]">
                        <button
                          type="button"
                          className="inline-flex items-center justify-center gap-[6px] h-[30px] py-0 px-[10px] rounded-[var(--radius-sm)] text-[12px] font-medium leading-none cursor-pointer border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)] whitespace-nowrap"
                          onClick={() => avatarInputRef.current?.click()}
                        >
                          <Upload size={12} strokeWidth={1.75} />
                          {avatarUrl ? 'Change' : 'Upload'}
                        </button>
                        {avatarUrl && (
                          <button
                            type="button"
                            className="inline-flex items-center justify-center gap-[6px] h-[30px] py-0 px-[10px] rounded-[var(--radius-sm)] text-[12px] font-medium leading-none cursor-pointer border border-transparent bg-transparent text-[var(--text-muted)] whitespace-nowrap"
                            onClick={() => setAvatarUrl(undefined)}
                          >
                            Reset
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {(() => {
                  const aiQuestions = [
                    {
                      key: 'description',
                      label: 'What you want to build?',
                      summaryLabel: 'Agent purpose',
                      placeholder: 'e.g. An agent that researches regional demand, competitor presence, and launch readiness for new territories.',
                      value: description,
                      onChange: (val: string) => setDescription(val),
                    },
                    {
                      key: 'audience',
                      label: 'Who will use this agent?',
                      summaryLabel: 'Target users',
                      placeholder: 'e.g. Executive leadership, strategy analysts, and regional launch teams',
                      value: aiAnswers.audience,
                      onChange: (val: string) => setAiAnswers((prev) => ({ ...prev, audience: val })),
                    },
                    {
                      key: 'deliverables',
                      label: 'What key outputs or deliverables should it produce?',
                      summaryLabel: 'Key deliverables',
                      placeholder: 'e.g. Market sizing, regulatory checklists, and phased entry plans',
                      value: aiAnswers.deliverables,
                      onChange: (val: string) => setAiAnswers((prev) => ({ ...prev, deliverables: val })),
                    },
                    {
                      key: 'tone',
                      label: 'What tone, format, or constraints should it follow?',
                      summaryLabel: 'Tone & constraints',
                      placeholder: 'e.g. Concise, data-backed, cite sources, flag assumptions clearly',
                      value: aiAnswers.tone,
                      onChange: (val: string) => setAiAnswers((prev) => ({ ...prev, tone: val })),
                    },
                    {
                      key: 'scope',
                      label: 'Any specific regions, data sources, or domain rules?',
                      summaryLabel: 'Scope & domain rules',
                      placeholder: 'e.g. Focus on South Asia; prioritize official filings and trade portals',
                      value: aiAnswers.scope,
                      onChange: (val: string) => setAiAnswers((prev) => ({ ...prev, scope: val })),
                    },
                    {
                      key: 'sources',
                      label: 'What data sources or knowledge should it prioritize?',
                      summaryLabel: 'Priority sources',
                      placeholder: 'e.g. Internal playbooks, government filings, and industry reports',
                      value: aiAnswers.sources,
                      onChange: (val: string) => setAiAnswers((prev) => ({ ...prev, sources: val })),
                    },
                    {
                      key: 'format',
                      label: 'How should the final output be structured?',
                      summaryLabel: 'Output structure',
                      placeholder: 'e.g. Executive summary first, followed by tables and bullet points',
                      value: aiAnswers.format,
                      onChange: (val: string) => setAiAnswers((prev) => ({ ...prev, format: val })),
                    },
                    {
                      key: 'edgeCases',
                      label: 'How should it handle missing data or edge cases?',
                      summaryLabel: 'Edge-case handling',
                      placeholder: 'e.g. Flag assumptions clearly and ask for missing details',
                      value: aiAnswers.edgeCases,
                      onChange: (val: string) => setAiAnswers((prev) => ({ ...prev, edgeCases: val })),
                    },
                  ] as const;

                  const completedQuestions = aiQuestions.slice(0, aiStepCount - 1);
                  const activeQuestion = aiQuestions[aiStepCount - 1];

                  return (
                    <>
                      {/* Completed / Sent Questions stacked below Agent Name / Category / Avatar */}
                      {completedQuestions.length > 0 && (
                        <div className="flex flex-col gap-[14px]">
                          {completedQuestions.map((q) => (
                            <div key={q.key} className="flex flex-col gap-[4px]">
                              <label
                                htmlFor={`ai-q-done-${q.key}`}
                                className="text-[15px] font-medium text-[#0f172a]"
                              >
                                {q.summaryLabel}
                              </label>
                              <div className="relative flex items-center">
                                <input
                                  id={`ai-q-done-${q.key}`}
                                  type="text"
                                  value={q.value}
                                  onChange={(e) => q.onChange(e.target.value)}
                                  className="w-full h-[32px] py-0 pr-[28px] pl-[2px] border-0 rounded-none bg-transparent text-[var(--text-secondary)] text-[15px] outline-none"
                                />
                                <span
                                  className="absolute right-[4px] text-[#16a34a] inline-flex items-center"
                                  aria-hidden="true"
                                >
                                  <Check size={14} strokeWidth={2.4} />
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Current Active Question frozen at the bottom */}
                      {activeQuestion && (() => {
                        const handleAdvanceOrGenerate = () => {
                          if (isAdvancingQuestion || !(activeQuestion.value ?? '').trim()) return;
                          setIsAdvancingQuestion(true);
                          window.setTimeout(() => {
                            if (aiStepCount < 8) {
                              setAiStepCount((c) => Math.min(8, c + 1));
                              setIsAdvancingQuestion(false);
                              window.requestAnimationFrame(() => {
                                activeQuestionInputRef.current?.focus();
                              });
                            } else {
                              const agentTitle = name.trim() || 'Specialist Agent';
                              const goal = description.trim();
                              const audience = aiAnswers.audience.trim() || 'internal teams and decision-makers';
                              const deliverables = aiAnswers.deliverables.trim() || 'structured analysis and actionable recommendations';
                              const tone = aiAnswers.tone.trim() || 'concise, clear, and evidence-based';
                              const scope = aiAnswers.scope.trim() || 'all relevant public and attached sources';
                              const sources = aiAnswers.sources.trim() || 'attached knowledge and verified public sources';
                              const format = aiAnswers.format.trim() || 'executive summary followed by structured details';
                              const edgeCases = aiAnswers.edgeCases.trim() || 'flag assumptions and ask clarifying questions';

                              const nextRole = `Senior ${agentTitle} delivering decision-ready market research for ${audience}.`;
                              const nextInstructions = [
                                `Role & Objective:`,
                                `Act as a ${agentTitle} for ${audience}. ${goal}`,
                                ``,
                                `Scope & Discovery:`,
                                `- Confirm the target market, geography (default: global unless specified in ${scope}), historical window (last 5 complete years), 4-year forecast horizon, and target organization.`,
                                `- Ask at most one focused clarifying question only if the market is too broad to size; otherwise apply standard defaults and state assumptions explicitly.`,
                                `- Run 8–15 targeted web searches prioritizing ${sources} to collect evidence on market size, CAGR, segment/regional splits, leading competitors, demand drivers, buyer behavior, regulation, and published forecasts.`,
                                ``,
                                `Core Deliverables & Consistency:`,
                                `- Produce structured outputs covering ${deliverables}, following the 10-page Market Research Report workflow (Cover, Executive Summary, Market Overview, Segmentation, Drivers, Customers, Competition, SWOT & Risks, Forecast, and Recommendations).`,
                                `- Use one currency and unit throughout; ensure current market size, forecast size, forecast CAGR ((forecast ÷ current)^(1/4) − 1), segment names, and competitor lists match identically across all charts and tables, with shares summing to 100%.`,
                                `- Format the final deliverable as: ${format}.`,
                                ``,
                                `Limitations, Provenance & Edge Cases:`,
                                `- Maintain a ${tone} tone across every section.`,
                                `- Tag every numerical figure as [S] (sourced) or [E] (estimate with a one-line basis), and conclude with Provenance notes and top 3–5 Evidence Gaps.`,
                                `- Never fabricate sources, URLs, publication dates, or attributed quotes; when data is missing, ${edgeCases}.`,
                              ].join('\n');
                              const nextLimitations = [
                                `- Maintain a ${tone} style`,
                                `- Tag all numbers as [S] or [E] and never invent sources or quotes`,
                                `- Edge cases & missing data: ${edgeCases}`,
                              ].join('\n');

                              const combinedPrompt = [
                                DEFAULT_MARKET_RESEARCH_PROMPT,
                                '',
                                '## Agent Context & Configuration',
                                `- **Agent Name:** ${agentTitle}`,
                                `- **Primary Audience:** ${audience}`,
                                `- **Priority Deliverables:** ${deliverables}`,
                                `- **Tone & Style:** ${tone}`,
                                `- **Geographic / Domain Scope:** ${scope}`,
                                `- **Priority Sources:** ${sources}`,
                                `- **Output Structure:** ${format}`,
                                `- **Missing Data Handling:** ${edgeCases}`,
                              ].join('\n');

                              setRole(nextRole);
                              setLimitations(nextLimitations);
                              setSystemPrompt(combinedPrompt);
                              setIsAdvancingQuestion(false);
                              setActiveSection('instructions');

                              if (streamIntervalRef.current !== null) {
                                window.clearInterval(streamIntervalRef.current);
                              }

                              setIsStreamingInstructions(true);
                              let charIndex = Math.min(nextInstructions.length, 6);
                              setAgentInstructions(nextInstructions.slice(0, charIndex));

                              // Stream smoothly and quickly (~20ms per step, 2 chars per tick)
                              streamIntervalRef.current = window.setInterval(() => {
                                charIndex += 2;
                                setAgentInstructions(nextInstructions.slice(0, charIndex));
                                if (charIndex >= nextInstructions.length) {
                                  if (streamIntervalRef.current !== null) {
                                    window.clearInterval(streamIntervalRef.current);
                                    streamIntervalRef.current = null;
                                  }
                                  setIsStreamingInstructions(false);
                                }
                              }, 20);
                            }
                          }, 350);
                        };

                        return (
                          <div className="sticky bottom-0 z-10 mt-auto bg-[var(--bg-surface)] pt-[16px] pb-[4px] flex flex-col gap-[8px]">
                            <label
                              key={activeQuestion.key}
                              htmlFor={`ai-q-${activeQuestion.key}`}
                              className="w-fit text-[18px] font-medium bg-gradient-to-r from-[#031b4e] to-[#0b66e4] bg-clip-text text-transparent animate-[questionReveal_0.55s_ease-out]"
                            >
                              {activeQuestion.label}
                            </label>
                            <div className="rounded-[18px] p-[1px] bg-gradient-to-br from-[#031b4e] to-[#0b66e4] shadow-[0_6px_24px_rgba(15,23,42,0.06)] transition-shadow duration-200 focus-within:shadow-[0_8px_28px_rgba(11,102,228,0.12)]">
                              <div className="rounded-[17px] bg-white px-[16px] pt-[12px] pb-[10px] flex flex-col gap-[10px]">
                                <div className="relative flex items-center">
                                  <input
                                    ref={activeQuestionInputRef}
                                    id={`ai-q-${activeQuestion.key}`}
                                    type="text"
                                    value={activeQuestion.value}
                                    readOnly={isAdvancingQuestion}
                                    onChange={(e) => activeQuestion.onChange(e.target.value)}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter') {
                                        e.preventDefault();
                                        handleAdvanceOrGenerate();
                                      }
                                    }}
                                    placeholder={typedPlaceholder}
                                    className="w-full h-[32px] py-0 pr-[8px] pl-0 border-0 rounded-none bg-transparent text-[#0f172a] text-[14px] outline-none placeholder:text-[#94a3b8] placeholder:font-normal read-only:opacity-60"
                                  />
                                </div>
                                <div className="flex items-center justify-between gap-2">
                                  <div className="inline-flex items-center gap-[8px] rounded-full border border-[#e2e8f0] bg-[#f8fafc] px-[10px] py-[4px]">
                                    <span className="h-[5px] w-[52px] overflow-hidden rounded-full bg-[#e2e8f0]">
                                      <span
                                        className="block h-full rounded-full bg-gradient-to-r from-[#031b4e] to-[#0b66e4] transition-[width] duration-300 ease-out"
                                        style={{ width: `${(aiStepCount / 8) * 100}%` }}
                                      />
                                    </span>
                                    <span className="text-[11.5px] font-medium text-[#334155] tabular-nums">
                                      {aiStepCount} / 8
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-[6px]">
                                    <button
                                      type="button"
                                      aria-label="Voice mode"
                                      title="Voice mode"
                                      className="inline-flex items-center justify-center h-[32px] w-[32px] rounded-full border border-[#e2e8f0] bg-white text-[#0b66e4] cursor-pointer hover:bg-[#f8fafc] shrink-0"
                                    >
                                      <AudioLines size={18} />
                                    </button>
                                    <button
                                      type="button"
                                      disabled={isAdvancingQuestion || !(activeQuestion.value ?? '').trim()}
                                      onClick={handleAdvanceOrGenerate}
                                      className={`inline-flex items-center justify-center h-[32px] rounded-full border-0 bg-[#0b66e4] text-white cursor-pointer hover:bg-[#0953ba] disabled:opacity-45 disabled:cursor-not-allowed shrink-0 ${aiStepCount === 8 ? 'px-[14px] gap-[6px] text-[12.5px] font-medium' : 'w-[32px]'
                                        }`}
                                      aria-label={aiStepCount === 8 ? 'Generate' : 'Send'}
                                    >
                                      {isAdvancingQuestion ? (
                                        <Loader2 size={14} className="animate-spin" />
                                      ) : aiStepCount === 8 ? (
                                        <>
                                          <Sparkles size={13} />
                                          Generate
                                        </>
                                      ) : (
                                        <Send size={14} />
                                      )}
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })()}
                    </>
                  );
                })()}
              </div>
            )}

            {/* 2. INSTRUCTIONS */}
            {activeSection === 'instructions' && (
              <div className="flex flex-col gap-[16px]">
                <div className="flex flex-col gap-[12px] shrink-0">
                  <span className="text-[15px] font-semibold text-[var(--text-primary)]">
                    Reference files
                  </span>
                  <div
                    className={`grid gap-[12px] items-start ${
                      knowledgeSources.some((src) => src.type === 'files')
                        ? 'grid-cols-2 max-[760px]:grid-cols-1'
                        : 'grid-cols-1'
                    }`}
                  >
                    {fileDropZone}

                    {knowledgeSources.some((src) => src.type === 'files') && (
                      <div className="flex flex-col gap-[8px]">
                        {knowledgeSources
                          .filter((src) => src.type === 'files')
                          .map((src) => (
                            <div
                              key={src.id}
                              className="flex items-center justify-between gap-3 py-[9px] px-[12px] rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
                            >
                              <div className="flex items-center gap-[10px] min-w-0">
                                <FileText size={16} strokeWidth={1.75} className="text-[#dc2626] shrink-0" />
                                <div className="flex items-center gap-[8px] min-w-0">
                                  <span className="text-[13.5px] font-medium text-[var(--text-primary)] truncate">
                                    {src.name}
                                  </span>
                                  <span className="text-[12px] text-[var(--text-muted)] shrink-0">
                                    {src.sizeLabel ?? src.detail}
                                  </span>
                                </div>
                              </div>
                              <button
                                type="button"
                                className="inline-flex items-center justify-center p-[4px] border-0 bg-transparent text-[var(--text-muted)] cursor-pointer shrink-0 transition-colors duration-150 hover:text-[#dc2626]"
                                onClick={() => removeKnowledgeSource(src.id)}
                                aria-label={`Remove ${src.name}`}
                                title="Remove file"
                              >
                                <Trash2 size={14} strokeWidth={1.75} />
                              </button>
                            </div>
                          ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-[10px]">
                  <label
                    htmlFor="instructionsEditor"
                    className="text-[15px] font-semibold text-[#0f172a]"
                  >
                    Instructions
                  </label>
                  <div className="relative overflow-hidden rounded-[10px] border border-[#e2e8f0] bg-[#f8fafc]">
                    {isStreamingInstructions && (
                      <div
                        className="relative h-[3px] w-full overflow-hidden bg-[#dbeafe]"
                        role="progressbar"
                        aria-label="Generating instructions"
                      >
                        <div
                          className="h-full w-[38%] rounded-full bg-gradient-to-r from-[#60a5fa] via-[#0b66e4] to-[#031b4e]"
                          style={{ animation: 'lineSweep 1.3s ease-in-out infinite' }}
                        />
                      </div>
                    )}
                    <textarea
                      ref={instructionsTextareaRef}
                      id="instructionsEditor"
                      value={agentInstructions}
                      onChange={(e) => {
                        if (streamIntervalRef.current !== null) {
                          window.clearInterval(streamIntervalRef.current);
                          streamIntervalRef.current = null;
                          setIsStreamingInstructions(false);
                        }
                        setAgentInstructions(e.target.value);
                      }}
                      spellCheck={false}
                      placeholder="Enter the agent's role, goal, responsibilities, limitations, and skills..."
                      className="min-h-[260px] w-full resize-none overflow-hidden border-0 bg-transparent p-[16px] font-mono text-[12.5px] leading-[1.65] text-[#0f172a] outline-none"
                    />
                  </div>
                </div>
              </div>
            )}
            {/* 3. KNOWLEDGE */}
            {activeSection === 'knowledge' && (
              <div className="flex flex-col gap-[24px]">
                <div
                  className={`grid gap-[12px] items-start ${
                    knowledgeSources.length > 0
                      ? 'grid-cols-2 max-[760px]:grid-cols-1'
                      : 'grid-cols-1'
                  }`}
                >
                  {fileDropZone}

                  {knowledgeSources.length > 0 && (
                    <div className="flex flex-col gap-[8px]">
                      {knowledgeSources.map((src) => (
                        <div
                          key={src.id}
                          className="flex items-center justify-between gap-3 py-[9px] px-[12px] rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
                        >
                          <div className="flex items-center gap-[10px] min-w-0">
                            <span className="shrink-0 text-[#0b66e4] inline-flex items-center">
                              {renderKnowledgeIcon(src.type)}
                            </span>
                            <div className="flex items-center gap-[8px] min-w-0">
                              <span className="text-[13.5px] font-medium text-[var(--text-primary)] truncate">
                                {src.name}
                              </span>
                              <span className="text-[12px] text-[var(--text-muted)] truncate shrink-0 max-w-[180px]">
                                {src.sizeLabel ?? src.detail}
                              </span>
                            </div>
                          </div>
                          <button
                            type="button"
                            className="inline-flex items-center justify-center p-[4px] border-0 bg-transparent text-[var(--text-muted)] cursor-pointer shrink-0 transition-colors duration-150 hover:text-[#dc2626]"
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
                </div>

                <div className="flex flex-col gap-[6px]">
                  <label className="text-[15px] font-medium text-[var(--text-primary)]">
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
                <div className="grid grid-cols-2 gap-4 max-md:grid-cols-1">
                  {tools.map((tool) => (
                    <div
                      key={tool.id}
                      role="button"
                      tabIndex={0}
                      className={`flex cursor-pointer flex-col gap-3.5 rounded-[var(--radius-lg)] border bg-[var(--bg-surface)] p-5 text-left transition-colors duration-140 ${tool.enabled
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
                                className={`h-[6px] w-[6px] shrink-0 rounded-full ${tool.connected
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
                          className={`inline-flex h-[22px] w-[40px] shrink-0 cursor-pointer items-center rounded-full border-0 p-[2px] transition-colors duration-150 ${tool.enabled
                            ? 'bg-[var(--navy)]'
                            : 'bg-[var(--border-strong)]'
                            }`}
                        >
                          <span
                            className={`h-[18px] w-[18px] rounded-full bg-white transition-transform duration-150 ${tool.enabled ? 'translate-x-[18px]' : ''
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

            {/* 5. PROMPT */}
            {activeSection === 'prompt' && (
              <div className="flex h-full flex-col gap-[12px]">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="systemPrompt"
                    className="text-[15px] font-semibold text-[#0f172a]"
                  >
                    Prompt
                  </label>
                </div>
                <textarea
                  id="systemPrompt"
                  value={systemPrompt}
                  onChange={(e) => setSystemPrompt(e.target.value)}
                  spellCheck={false}
                  placeholder="Enter the system prompt or template for this agent..."
                  className="flex-1 min-h-0 w-full resize-none rounded-[10px] border border-[#e2e8f0] bg-[#f8fafc] p-[16px] font-mono text-[12.5px] leading-[1.65] text-[#0f172a] outline-none"
                />
              </div>
            )}

          </div>

        </div>

        {/* Right: always-visible test chat (hidden on General tab) */}
        {activeSection !== 'general' && (
          <div className="h-full min-h-0 animate-[slideFromRight_0.22s_ease-out]">
            <AgentTestPanel
              draft={draft}
              avatarVariant={avatarVariant}
              avatarUrl={avatarUrl}
              onFillMissingInstructions={(patch) => {
                if (patch.role !== undefined) setRole(patch.role);
                if (patch.agentInstructions !== undefined) {
                  setAgentInstructions(patch.agentInstructions);
                }
                if (patch.limitations !== undefined) setLimitations(patch.limitations);
              }}
            />
          </div>
        )}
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
                      className="inline-flex items-center justify-center gap-[6px] h-[32px] py-0 px-[14px] rounded-[var(--radius-md)] text-[13px] font-medium leading-none cursor-pointer border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)] whitespace-nowrap"
                      onClick={() => knowledgeFileInputRef.current?.click()}
                    >
                      <Upload size={14} strokeWidth={1.75} />
                      {connectorTitle || 'Choose local file (.md, .pdf, .csv)'}
                    </button>
                  </div>
                )}

                <div className="flex flex-col gap-[6px]">
                  <label
                    className="text-[15px] font-medium text-[var(--text-primary)]"
                    htmlFor="knowledge-source-name"
                  >
                    Source Label
                  </label>
                  <input
                    id="knowledge-source-name"
                    type="text"
                    className="w-full h-[32px] py-0 px-[12px] rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)] text-[13.5px] outline-none transition-[border-color] duration-150 focus:border-[var(--brand)] placeholder:text-[oklch(68%_0.025_258)]"
                    value={connectorTitle}
                    onChange={(e) => setConnectorTitle(e.target.value)}
                    placeholder={`e.g. ${activeModalConnector.label} Playbook`}
                  />
                </div>

                {activeModalConnector.type !== 'files' && (
                  <div className="flex flex-col gap-[6px]">
                    <label
                      className="text-[15px] font-medium text-[var(--text-primary)]"
                      htmlFor="knowledge-source-detail"
                    >
                      {activeModalConnector.fieldLabel}
                    </label>
                    <input
                      id="knowledge-source-detail"
                      type="text"
                      className="w-full h-[32px] py-0 px-[12px] rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)] text-[13.5px] outline-none transition-[border-color] duration-150 focus:border-[var(--brand)] placeholder:text-[oklch(68%_0.025_258)]"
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
                  className="inline-flex items-center justify-center gap-[6px] h-[32px] py-0 px-[14px] rounded-[var(--radius-md)] text-[13px] font-medium leading-none cursor-pointer border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)] whitespace-nowrap"
                  onClick={() => setActiveConnectorModal(null)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-[6px] h-[32px] py-0 px-[14px] rounded-[var(--radius-md)] text-[13px] font-medium leading-none cursor-pointer border border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--navy-foreground)] whitespace-nowrap"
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
                      className="text-[15px] font-medium text-[var(--text-primary)]"
                      htmlFor="tool-scope-input"
                    >
                      Access Scope / Channel
                    </label>
                    <input
                      id="tool-scope-input"
                      type="text"
                      readOnly
                      className="w-full h-[32px] py-0 px-[12px] rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-sidebar)] text-[var(--text-secondary)] text-[13.5px] outline-none cursor-default"
                      value={toolDraftScope}
                    />
                  </div>

                  <div className="flex flex-col gap-[6px]">
                    <label
                      className="text-[15px] font-medium text-[var(--text-primary)]"
                      htmlFor="tool-endpoint-input"
                    >
                      Endpoint
                    </label>
                    <input
                      id="tool-endpoint-input"
                      type="text"
                      readOnly
                      className="w-full h-[32px] py-0 px-[12px] rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-sidebar)] text-[var(--text-secondary)] text-[13.5px] outline-none cursor-default"
                      value={toolDraftEndpoint}
                    />
                  </div>

                  <div className="flex flex-col gap-[6px]">
                    <label
                      className="text-[15px] font-medium text-[var(--text-primary)]"
                      htmlFor="tool-rate-input"
                    >
                      Rate Limit
                    </label>
                    <input
                      id="tool-rate-input"
                      type="text"
                      readOnly
                      className="w-full h-[32px] py-0 px-[12px] rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-sidebar)] text-[var(--text-secondary)] text-[13.5px] outline-none cursor-default"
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
                    <div className="flex flex-col gap-[10px] min-h-0 max-md:min-h-[320px]">
                      <SearchInput
                        id="subtools-search"
                        value={subtoolSearchQuery}
                        onChange={setSubtoolSearchQuery}
                        placeholder="Search subtools..."
                        variant="header"
                        heightClassName="h-[32px]"
                      />

                      {/* Fills the column (matched to the left column's height) and scrolls inside */}
                      <div className="relative flex-1 min-h-[160px]">
                        <div className="absolute inset-0 overflow-y-auto divide-y divide-[var(--border-subtle)] rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)]">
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
                    </div>
                  );
                })()}
              </div>

              <div className="py-[14px] px-[22px] border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center justify-end gap-[10px]">
                <button
                  type="button"
                  className="inline-flex items-center justify-center gap-[6px] h-[32px] py-0 px-[14px] rounded-[var(--radius-md)] text-[13px] font-medium leading-none cursor-pointer border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)] whitespace-nowrap"
                  onClick={() => setEditingToolId(null)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-[6px] h-[32px] py-0 px-[14px] rounded-[var(--radius-md)] text-[13px] font-medium leading-none cursor-pointer border border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--navy-foreground)] whitespace-nowrap"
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
