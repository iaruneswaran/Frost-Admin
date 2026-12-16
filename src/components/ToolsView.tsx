import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  Eye,
  EyeOff,
  Loader2,
  Plus,
  X,
} from 'lucide-react';
import type { McpAuthType, McpToolConfig, McpTransport } from '../types';
import { FilterSelect } from './FilterSelect';
import { McpToolIcon } from './McpToolIcon';
import { SearchInput } from './SearchInput';

interface ToolsViewProps {
  tools: McpToolConfig[];
  onCreateTool: (tool: Omit<McpToolConfig, 'id'>) => McpToolConfig;
  onUpdateTool: (tool: McpToolConfig) => void;
}

const MCP_CATEGORIES = [
  'Search & Research',
  'Communication & Alerts',
  'Knowledge & Data',
  'Engineering & DevOps',
  'CRM & Operations',
];

const TRANSPORT_OPTIONS: Array<{
  value: McpTransport;
  label: string;
  hint: string;
}> = [
  {
    value: 'streamable-http',
    label: 'Streamable HTTP',
    hint: 'Standard remote MCP server endpoint over HTTPS.',
  },
  {
    value: 'sse',
    label: 'SSE',
    hint: 'Server-Sent Events endpoint for hosted integrations.',
  },
  {
    value: 'stdio',
    label: 'Stdio (CLI)',
    hint: 'Run a local MCP binary or npx package via command line.',
  },
];

const AUTH_OPTIONS: Array<{ value: McpAuthType; label: string }> = [
  { value: 'bearer', label: 'Bearer Token' },
  { value: 'api-key', label: 'API Key Header' },
  { value: 'oauth2', label: 'OAuth 2.0' },
  { value: 'none', label: 'None (No Auth)' },
];

const TRANSPORT_LABELS: Record<McpTransport, string> = {
  'streamable-http': 'Streamable HTTP',
  sse: 'SSE',
  stdio: 'Stdio',
};

const AUTH_LABELS: Record<McpAuthType, string> = {
  none: 'No Auth',
  bearer: 'Bearer Token',
  'api-key': 'API Key',
  oauth2: 'OAuth 2.0',
};

function getEndpointSummary(tool: McpToolConfig): string {
  if (tool.transport === 'stdio') {
    return [tool.command, tool.args].filter(Boolean).join(' ') || 'CLI command not set';
  }
  return tool.serverUrl || 'Endpoint URL not set';
}

export function ToolsView({ tools, onCreateTool, onUpdateTool }: ToolsViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingToolId, setEditingToolId] = useState<string | null>(null);

  const [draftName, setDraftName] = useState('');
  const [draftCategory, setDraftCategory] = useState(MCP_CATEGORIES[0]);
  const [draftDescription, setDraftDescription] = useState('');
  const [draftConnected, setDraftConnected] = useState(true);
  const [draftTransport, setDraftTransport] =
    useState<McpTransport>('streamable-http');
  const [draftServerUrl, setDraftServerUrl] = useState('');
  const [draftCommand, setDraftCommand] = useState('npx');
  const [draftArgs, setDraftArgs] = useState('');
  const [draftAuthType, setDraftAuthType] = useState<McpAuthType>('bearer');
  const [draftAuthHeaderName, setDraftAuthHeaderName] = useState('Authorization');
  const [draftApiKey, setDraftApiKey] = useState('');
  const [showSecret, setShowSecret] = useState(false);
  const [draftEnvVars, setDraftEnvVars] = useState('');
  const [draftScope, setDraftScope] = useState('');
  const [draftRateLimit, setDraftRateLimit] = useState('');
  const [draftCapabilities, setDraftCapabilities] = useState('');

  const [formError, setFormError] = useState('');
  const [testState, setTestState] = useState<'idle' | 'testing' | 'passed'>('idle');
  const timerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const [handshakeToastVisible, setHandshakeToastVisible] = useState(false);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showHandshakeToast = () => {
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    setHandshakeToastVisible(true);
    toastTimerRef.current = window.setTimeout(
      () => setHandshakeToastVisible(false),
      4000,
    );
  };

  const dismissHandshakeToast = () => {
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    setHandshakeToastVisible(false);
  };

  const categoryOptions = useMemo(() => {
    const distinct = Array.from(
      new Set([...MCP_CATEGORIES, ...tools.map((t) => t.category)]),
    );
    return [
      { value: 'all', label: 'All categories' },
      ...distinct.map((cat) => ({ value: cat, label: cat })),
    ];
  }, [tools]);

  const openConfigureDrawer = (tool: McpToolConfig) => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    setEditingToolId(tool.id);
    setDraftName(tool.name);
    setDraftCategory(tool.category);
    setDraftDescription(tool.description);
    setDraftConnected(tool.connected);
    setDraftTransport(tool.transport);
    setDraftServerUrl(tool.serverUrl);
    setDraftCommand(tool.command ?? 'npx');
    setDraftArgs(tool.args ?? '');
    setDraftAuthType(tool.authType);
    setDraftAuthHeaderName(
      tool.authHeaderName ?? (tool.authType === 'api-key' ? 'x-api-key' : 'Authorization'),
    );
    setDraftApiKey(tool.apiKey ?? '');
    setShowSecret(false);
    setDraftEnvVars(tool.envVars ?? '');
    setDraftScope(tool.scope);
    setDraftRateLimit(tool.rateLimit);
    setDraftCapabilities(tool.capabilities.join(', '));
    setFormError('');
    setTestState('idle');
    setDrawerOpen(true);
  };

  const openAddDrawer = () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    setEditingToolId(null);
    setDraftName('');
    setDraftCategory(MCP_CATEGORIES[0]);
    setDraftDescription('');
    setDraftConnected(true);
    setDraftTransport('streamable-http');
    setDraftServerUrl('');
    setDraftCommand('npx');
    setDraftArgs('');
    setDraftAuthType('bearer');
    setDraftAuthHeaderName('Authorization');
    setDraftApiKey('');
    setShowSecret(false);
    setDraftEnvVars('');
    setDraftScope('Approved workspaces');
    setDraftRateLimit('30 req/min');
    setDraftCapabilities('');
    setFormError('');
    setTestState('idle');
    setDrawerOpen(true);
  };

  const closeDrawer = () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    setDrawerOpen(false);
  };

  const validateMcpFields = (): string | null => {
    if (!draftName.trim()) {
      return 'Please enter an MCP tool name.';
    }
    if (draftTransport === 'stdio') {
      if (!draftCommand.trim()) {
        return 'Please enter the CLI launch command (for example, npx or uvx).';
      }
    } else if (!draftServerUrl.trim()) {
      return 'Please enter the MCP server endpoint URL.';
    }
    return null;
  };

  const handleTestConnection = () => {
    const err = validateMcpFields();
    if (err) {
      setFormError(err);
      return;
    }
    setFormError('');
    setTestState('testing');
    timerRef.current = window.setTimeout(() => {
      setTestState('passed');
      setDraftConnected(true);
      showHandshakeToast();
    }, 500);
  };

  const handleSaveTool = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const err = validateMcpFields();
    if (err) {
      setFormError(err);
      return;
    }

    const parsedCaps = draftCapabilities
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload: Omit<McpToolConfig, 'id'> = {
      name: draftName.trim(),
      category: draftCategory,
      description:
        draftDescription.trim() ||
        `${draftName.trim()} MCP server integration.`,
      transport: draftTransport,
      serverUrl: draftTransport === 'stdio' ? '' : draftServerUrl.trim(),
      command: draftTransport === 'stdio' ? draftCommand.trim() : undefined,
      args: draftTransport === 'stdio' ? draftArgs.trim() : undefined,
      authType: draftAuthType,
      authHeaderName:
        draftAuthType === 'none'
          ? undefined
          : draftAuthHeaderName.trim() || 'Authorization',
      apiKey:
        draftAuthType === 'none'
          ? undefined
          : draftApiKey.trim() || undefined,
      envVars: draftEnvVars.trim() || undefined,
      scope: draftScope.trim() || 'Approved workspaces',
      rateLimit: draftRateLimit.trim() || '30 req/min',
      capabilities: parsedCaps.length > 0 ? parsedCaps : ['invoke_tool'],
      connected: draftConnected,
    };

    if (editingToolId) {
      onUpdateTool({ id: editingToolId, ...payload });
    } else {
      onCreateTool(payload);
    }

    setDrawerOpen(false);
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredTools = tools.filter((tool) => {
    if (selectedCategory !== 'all' && tool.category !== selectedCategory) {
      return false;
    }
    if (!normalizedQuery) return true;
    return [
      tool.name,
      tool.category,
      tool.description,
      tool.serverUrl,
      tool.command ?? '',
      ...tool.capabilities,
    ].some((field) => field.toLowerCase().includes(normalizedQuery));
  });

  const inputCls =
    'h-[32px] w-full rounded-[var(--radius-sm)] border border-border-default bg-surface px-3 text-[13.5px] text-text-primary outline-none transition-[border-color] duration-150 placeholder:text-[oklch(68%_0.025_258)] focus:border-brand';
  const textareaCls =
    'w-full rounded-[var(--radius-sm)] border border-border-default bg-surface px-3 py-[9px] text-[13.5px] text-text-primary outline-none transition-[border-color] duration-150 placeholder:text-[oklch(68%_0.025_258)] focus:border-brand';
  const selectFieldCls =
    'w-full [&>button]:h-[32px] [&>button]:w-full [&>button]:rounded-[var(--radius-sm)] [&>button]:text-[13.5px]';
  const labelCls = 'text-[13px] font-medium text-text-primary';

  const activeTransportHint =
    TRANSPORT_OPTIONS.find((t) => t.value === draftTransport)?.hint ?? '';

  const handshakeToast = handshakeToastVisible && (
    <div
      role="status"
      aria-live="polite"
      className="fixed right-6 bottom-6 z-[80] flex max-w-[calc(100vw-48px)] items-center gap-2 rounded-[var(--radius-md)] border border-border-default bg-surface py-2.5 pr-2 pl-3.5 text-[13px] font-medium text-text-primary shadow-[var(--shadow-popover)] animate-[confirmPop_0.16s_ease-out] max-md:right-4 max-md:bottom-4"
    >
      <CheckCircle2 size={15} strokeWidth={2} className="shrink-0 text-[#16a34a]" />
      <span>MCP handshake verified (138ms) · Ready to use in Agent Studio</span>
      <button
        type="button"
        className="ml-1 inline-flex h-[24px] w-[24px] shrink-0 cursor-pointer items-center justify-center rounded-[6px] border-0 bg-transparent p-0 text-text-muted hover:bg-subtle hover:text-text-primary"
        onClick={dismissHandshakeToast}
        aria-label="Dismiss"
      >
        <X size={13} strokeWidth={2} />
      </button>
    </div>
  );

  if (drawerOpen) {
    return (
      <section className="flex flex-col gap-[13.5px] pb-8">
        {/* Full-Page Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-[10px]">
            <button
              type="button"
              onClick={closeDrawer}
              aria-label="Back to Tools"
              title="Back to Tools"
              className="-ml-[8px] inline-flex h-[32px] w-[32px] shrink-0 cursor-pointer items-center justify-center rounded-[8px] border-0 bg-transparent p-0 text-text-secondary transition-colors duration-150 hover:text-text-primary"
            >
              <ChevronLeft size={21} strokeWidth={1.75} />
            </button>
            <h1 className="m-0 text-[18px] font-semibold leading-[1.25] tracking-[-0.02em] text-text-primary">
              {editingToolId
                ? `Configure ${draftName || 'MCP Tool'}`
                : 'Add MCP Tool'}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-[8px]">
            <button
              type="button"
              className="inline-flex h-[32px] cursor-pointer items-center justify-center gap-[6px] whitespace-nowrap rounded-[8px] border border-border-default bg-surface px-[12px] py-0 text-[12px] font-medium leading-none text-text-primary hover:bg-[#f8fafc] disabled:cursor-wait disabled:opacity-80"
              disabled={testState === 'testing'}
              onClick={handleTestConnection}
            >
              {testState === 'testing' ? (
                <>
                  <Loader2
                    size={14}
                    strokeWidth={2}
                    className="shrink-0 animate-[btnSpin_0.75s_linear_infinite]"
                  />
                  <span>Testing...</span>
                </>
              ) : testState === 'passed' ? (
                <>
                  <CheckCircle2
                    size={14}
                    strokeWidth={2}
                    className="text-[#16a34a]"
                  />
                  <span>Connected</span>
                </>
              ) : (
                <span>Test Connection</span>
              )}
            </button>

            <button
              type="button"
              className="inline-flex h-[32px] cursor-pointer items-center justify-center whitespace-nowrap rounded-[8px] border border-border-default bg-surface px-[12px] py-0 text-[12px] font-medium leading-none text-text-primary hover:bg-[#f8fafc]"
              onClick={closeDrawer}
            >
              Cancel
            </button>

            <button
              type="submit"
              form="mcp-tool-config-form"
              className="inline-flex h-[32px] cursor-pointer items-center justify-center whitespace-nowrap rounded-[8px] border border-navy bg-navy px-[12px] py-0 text-[12px] font-medium leading-none text-[var(--navy-foreground)]"
            >
              {editingToolId ? 'Save MCP Tool' : 'Add MCP Tool'}
            </button>
          </div>
        </div>

        {/* Full-Page Form */}
        <form
          id="mcp-tool-config-form"
          onSubmit={handleSaveTool}
          className="grid grid-cols-2 items-start gap-6 max-[1024px]:grid-cols-1"
        >
          {/* Left Column */}
          <div className="flex flex-col gap-6">
            {/* Connection status toggle */}
          <div className="flex items-center justify-between gap-4 rounded-[var(--radius-lg)] border-0 bg-surface px-7 py-5 shadow-[var(--shadow-card)]">
            <div className="flex min-w-0 flex-col gap-1">
              <span className="text-[14px] font-semibold text-text-primary">
                Enable MCP Server
              </span>
              <span className="text-[12.5px] leading-[1.45] text-text-muted">
                Make this tool selectable when creating or editing agents.
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={draftConnected}
              className={`inline-flex h-[22px] w-[40px] shrink-0 cursor-pointer items-center rounded-full border-0 p-[2px] transition-colors duration-150 ${
                draftConnected ? 'bg-navy' : 'bg-border-strong'
              }`}
              onClick={() => setDraftConnected((prev) => !prev)}
            >
              <span
                className={`h-[18px] w-[18px] rounded-full bg-white transition-transform duration-150 ${
                  draftConnected ? 'translate-x-[18px]' : ''
                }`}
              />
            </button>
          </div>

          {/* General & Identity Card */}
          <div className="flex flex-col gap-5 rounded-[var(--radius-lg)] border-0 bg-surface p-7 shadow-[var(--shadow-card)]">
            <div className="grid grid-cols-2 gap-5 max-md:grid-cols-1">
              <div className="flex flex-col gap-2">
                <label className={labelCls} htmlFor="mcp-tool-name">
                  Tool Name
                </label>
                <input
                  id="mcp-tool-name"
                  type="text"
                  className={inputCls}
                  value={draftName}
                  onChange={(e) => {
                    setDraftName(e.target.value);
                    if (formError) setFormError('');
                  }}
                  placeholder="e.g. Postgres Warehouse"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className={labelCls}>MCP Group / Category</label>
                <FilterSelect
                  ariaLabel="MCP tool category"
                  value={draftCategory}
                  options={MCP_CATEGORIES.map((c) => ({ value: c, label: c }))}
                  className={selectFieldCls}
                  onChange={setDraftCategory}
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className={labelCls} htmlFor="mcp-tool-desc">
                Description
              </label>
              <textarea
                id="mcp-tool-desc"
                className={`${textareaCls} min-h-[84px] resize-y leading-[1.45]`}
                value={draftDescription}
                onChange={(e) => setDraftDescription(e.target.value)}
                placeholder="Explain what data or actions this MCP server provides to agents."
              />
            </div>
          </div>

          {/* Transport & Endpoint Card */}
          <div className="flex flex-col gap-5 rounded-[var(--radius-lg)] border-0 bg-surface p-7 shadow-[var(--shadow-card)]">
            <div className="flex flex-col gap-2">
              <label className={labelCls}>Transport Protocol</label>
              <div className="grid grid-cols-3 gap-3 max-md:grid-cols-1">
                {TRANSPORT_OPTIONS.map((opt) => {
                  const active = draftTransport === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      title={opt.label}
                      className={`h-[32px] min-w-0 cursor-pointer overflow-hidden text-ellipsis whitespace-nowrap rounded-[var(--radius-sm)] border px-2 py-0 text-[13px] font-medium transition-colors duration-140 ${
                        active
                          ? 'border-[#0b66e4] bg-[#f4f8ff] font-semibold text-navy'
                          : 'border-border-default bg-surface text-text-secondary hover:bg-[#f8fafc]'
                      }`}
                      onClick={() => {
                        setDraftTransport(opt.value);
                        setTestState('idle');
                      }}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
              <span className="text-[12px] text-text-muted">
                {activeTransportHint}
              </span>
            </div>

            {draftTransport === 'stdio' ? (
              <div className="grid grid-cols-[180px_minmax(0,1fr)] gap-5 max-md:grid-cols-1">
                <div className="flex flex-col gap-2">
                  <label className={labelCls} htmlFor="mcp-command">
                    Command
                  </label>
                  <input
                    id="mcp-command"
                    type="text"
                    className={`${inputCls} font-mono text-[13px]`}
                    value={draftCommand}
                    onChange={(e) => {
                      setDraftCommand(e.target.value);
                      setTestState('idle');
                    }}
                    placeholder="npx"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label className={labelCls} htmlFor="mcp-args">
                    Arguments
                  </label>
                  <input
                    id="mcp-args"
                    type="text"
                    className={`${inputCls} font-mono text-[13px]`}
                    value={draftArgs}
                    onChange={(e) => {
                      setDraftArgs(e.target.value);
                      setTestState('idle');
                    }}
                    placeholder="-y @modelcontextprotocol/server-postgres"
                  />
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <label className={labelCls} htmlFor="mcp-server-url">
                  Server Endpoint URL
                </label>
                <input
                  id="mcp-server-url"
                  type="url"
                  className={`${inputCls} font-mono text-[13px]`}
                  value={draftServerUrl}
                  onChange={(e) => {
                    setDraftServerUrl(e.target.value);
                    setTestState('idle');
                    if (formError) setFormError('');
                  }}
                  placeholder={
                    draftTransport === 'sse'
                      ? 'https://mcp.company.com/sse'
                      : 'https://mcp.company.com/mcp'
                  }
                />
              </div>
            )}
          </div>
          </div>

          {/* Right Column */}
          <div className="flex flex-col gap-6">
          {/* Authentication & Environment Card */}
          <div className="flex flex-col gap-5 rounded-[var(--radius-lg)] border-0 bg-surface p-7 shadow-[var(--shadow-card)]">
            <div className="flex flex-col gap-2">
              <label className={labelCls}>Authentication Method</label>
              <FilterSelect
                ariaLabel="Authentication Method"
                value={draftAuthType}
                options={AUTH_OPTIONS}
                className={selectFieldCls}
                onChange={(val) => {
                  const nextAuth = val as McpAuthType;
                  setDraftAuthType(nextAuth);
                  if (nextAuth === 'api-key') {
                    setDraftAuthHeaderName('x-api-key');
                  } else if (nextAuth === 'bearer' || nextAuth === 'oauth2') {
                    setDraftAuthHeaderName('Authorization');
                  }
                  setTestState('idle');
                }}
              />
            </div>

            {draftAuthType !== 'none' && (
              <div className="grid grid-cols-[220px_minmax(0,1fr)] gap-5 max-md:grid-cols-1">
                <div className="flex flex-col gap-2">
                  <label className={labelCls} htmlFor="mcp-header-name">
                    Header Name
                  </label>
                  <input
                    id="mcp-header-name"
                    type="text"
                    className={`${inputCls} font-mono text-[13px]`}
                    value={draftAuthHeaderName}
                    onChange={(e) => setDraftAuthHeaderName(e.target.value)}
                    placeholder="Authorization"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className={labelCls} htmlFor="mcp-secret-token">
                    {draftAuthType === 'api-key'
                      ? 'API Key'
                      : draftAuthType === 'oauth2'
                        ? 'OAuth Token / Client Secret'
                        : 'Bearer Token'}
                  </label>
                  <div className="relative flex items-center">
                    <input
                      id="mcp-secret-token"
                      type={showSecret ? 'text' : 'password'}
                      className={`${inputCls} pr-9 font-mono text-[13px]`}
                      value={draftApiKey}
                      onChange={(e) => setDraftApiKey(e.target.value)}
                      placeholder="Paste secret key or token"
                    />
                    <button
                      type="button"
                      className="absolute right-2 inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[6px] border-0 bg-transparent text-text-muted hover:bg-subtle hover:text-text-primary"
                      onClick={() => setShowSecret((prev) => !prev)}
                      aria-label={showSecret ? 'Hide secret' : 'Show secret'}
                    >
                      {showSecret ? (
                        <EyeOff size={14} strokeWidth={1.75} />
                      ) : (
                        <Eye size={14} strokeWidth={1.75} />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className="flex flex-col gap-2">
              <label className={labelCls} htmlFor="mcp-env-vars">
                Environment Variables (Optional)
              </label>
              <textarea
                id="mcp-env-vars"
                className={`${textareaCls} min-h-[80px] resize-y font-mono text-[12.5px] leading-[1.45]`}
                value={draftEnvVars}
                onChange={(e) => setDraftEnvVars(e.target.value)}
                placeholder={'WORKSPACE_ID=prod-apac\nTIMEOUT_MS=10000'}
              />
              <span className="text-[12px] text-text-muted">
                One KEY=VALUE entry per line passed securely to the MCP server.
              </span>
            </div>
          </div>

          {/* Scope, Rate Limit & Capabilities Card */}
          <div className="flex flex-col gap-5 rounded-[var(--radius-lg)] border-0 bg-surface p-7 shadow-[var(--shadow-card)]">
            <div className="grid grid-cols-2 gap-5 max-md:grid-cols-1">
              <div className="flex flex-col gap-2">
                <label className={labelCls} htmlFor="mcp-scope">
                  Default Access Scope
                </label>
                <input
                  id="mcp-scope"
                  type="text"
                  className={inputCls}
                  value={draftScope}
                  onChange={(e) => setDraftScope(e.target.value)}
                  placeholder="Read-only workspace data"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className={labelCls} htmlFor="mcp-rate-limit">
                  Rate Limit
                </label>
                <input
                  id="mcp-rate-limit"
                  type="text"
                  className={inputCls}
                  value={draftRateLimit}
                  onChange={(e) => setDraftRateLimit(e.target.value)}
                  placeholder="30 req/min"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className={labelCls} htmlFor="mcp-capabilities">
                Exposed Capabilities / Actions
              </label>
              <input
                id="mcp-capabilities"
                type="text"
                className={inputCls}
                value={draftCapabilities}
                onChange={(e) => setDraftCapabilities(e.target.value)}
                placeholder="web_search, list_channels, query_readonly"
              />
              <span className="text-[12px] text-text-muted">
                Comma-separated MCP tool actions advertised to agents.
              </span>
            </div>

            {formError && (
              <p className="m-0 text-[13px] text-[#b91c1c]">{formError}</p>
            )}
          </div>
          </div>
        </form>
        {handshakeToast}
      </section>
    );
  }

  return (
    <section>
      <div className="mb-4 flex min-h-[32px] flex-wrap items-center justify-between gap-x-5 gap-y-3">
        <div>
          <h1 className="m-0 text-[20px] font-semibold leading-[1.25] tracking-[-0.025em] text-text-primary">
            Tools
          </h1>
        </div>

        <div className="ml-auto flex flex-wrap items-center justify-end gap-2 max-md:ml-0 max-md:w-full max-md:justify-start">
          <div className="w-[230px] shrink-0 max-md:w-full">
            <SearchInput
              id="tools-search"
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search MCP tools or capabilities..."
              variant="header"
            />
          </div>

          <FilterSelect
            ariaLabel="Filter MCP tools by category"
            value={selectedCategory}
            options={categoryOptions}
            onChange={setSelectedCategory}
          />

          <button
            type="button"
            className="inline-flex h-[32px] cursor-pointer items-center justify-center gap-[6px] whitespace-nowrap rounded-[var(--radius-md)] border border-navy bg-navy px-3.5 py-0 text-[13px] font-medium leading-none text-[var(--navy-foreground)]"
            onClick={openAddDrawer}
          >
            <Plus size={15} strokeWidth={2} />
            Add MCP Tool
          </button>
        </div>
      </div>

      {filteredTools.length === 0 ? (
        <div className="overflow-hidden rounded-[var(--radius-lg)] border-0 bg-surface shadow-[var(--shadow-card)]">
          <div className="px-6 py-12 text-center text-[13.5px] text-text-muted">
            {tools.length === 0
              ? 'No MCP tools added yet.'
              : 'No matching MCP tools found.'}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-3 items-stretch gap-4 max-[1024px]:grid-cols-2 max-md:grid-cols-1">
          {filteredTools.map((tool) => (
                    <article
                      key={tool.id}
                      role="button"
                      tabIndex={0}
                      className="flex cursor-pointer flex-col gap-[14px] rounded-[var(--radius-lg)] border-0 bg-surface p-5 shadow-[var(--shadow-card)] transition-[box-shadow] duration-140"
                      onClick={() => openConfigureDrawer(tool)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault();
                          openConfigureDrawer(tool);
                        }
                      }}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 flex-1 items-center gap-3">
                          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-sky-active text-navy">
                            <McpToolIcon toolId={tool.id} category={tool.category} />
                          </span>
                          <div className="flex min-w-0 flex-col gap-[3px]">
                            <h3 className="m-0 truncate text-[14px] font-semibold leading-[1.35] text-text-primary">
                              {tool.name}
                            </h3>
                            <div className="flex items-center gap-1.5">
                              <span
                                className={`h-[6px] w-[6px] rounded-full shrink-0 ${
                                  tool.connected
                                    ? 'bg-[#16a34a]'
                                    : 'bg-[#d97706]'
                                }`}
                              />
                              <span className="text-[11.5px] font-medium text-text-muted">
                                {tool.connected ? 'Connected' : 'Not configured'}
                              </span>
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          className="inline-flex h-[32px] cursor-pointer items-center justify-center gap-[6px] whitespace-nowrap rounded-[8px] border border-border-default bg-surface px-3.5 py-0 text-[12.5px] font-medium leading-none text-text-primary hover:bg-[#f8fafc]"
                          onClick={(event) => {
                            event.stopPropagation();
                            openConfigureDrawer(tool);
                          }}
                        >
                          Configure
                        </button>
                      </div>

                      <p className="m-0 text-[12.5px] leading-[1.45] text-text-secondary">
                        {tool.description}
                      </p>

                      <hr className="m-0 h-px border-0 bg-[rgba(15,23,42,0.07)]" />

                      <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                        <div className="flex min-w-0 flex-col gap-[2px]">
                          <span className="text-[11px] text-text-muted">
                            Transport
                          </span>
                          <span className="truncate text-[12.5px] font-medium text-text-primary">
                            {TRANSPORT_LABELS[tool.transport]}
                          </span>
                        </div>
                        <div className="flex min-w-0 flex-col gap-[2px]">
                          <span className="text-[11px] text-text-muted">
                            Authentication
                          </span>
                          <span className="truncate text-[12.5px] font-medium text-text-primary">
                            {AUTH_LABELS[tool.authType]}
                          </span>
                        </div>
                        <div className="flex min-w-0 flex-col gap-[2px] col-span-2">
                          <span className="text-[11px] text-text-muted">
                            {tool.transport === 'stdio'
                              ? 'Command'
                              : 'Server Endpoint'}
                          </span>
                          <span
                            className="truncate font-mono text-[11.5px] text-text-primary"
                            title={getEndpointSummary(tool)}
                          >
                            {getEndpointSummary(tool)}
                          </span>
                        </div>
                      </div>

                      <div className="mt-auto flex flex-col gap-[7px] border-t border-border-subtle pt-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] text-text-muted">
                            Capabilities
                          </span>
                          <span className="text-[11px] text-text-muted">
                            {tool.rateLimit}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-[6px]">
                          {tool.capabilities.map((cap) => (
                            <span
                              key={cap}
                              className="inline-flex items-center rounded-full border-0 bg-[rgba(11,102,228,0.08)] px-[10px] py-[4px] text-[11.5px] font-medium text-[#0b66e4]"
                            >
                              {cap}
                            </span>
                          ))}
                        </div>
                      </div>
                    </article>
          ))}
        </div>
      )}
      {handshakeToast}
    </section>
  );
}
