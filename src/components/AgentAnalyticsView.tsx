import { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  Clock,
  Flame,
  Settings2,
  Wrench,
} from 'lucide-react';
import type { Agent } from '../types';
import { AgentAvatar } from './AgentAvatar';
import { FilterSelect } from './FilterSelect';

type AnalyticsRange = '7d' | '30d' | '90d';
type ChartMetricTab = 'tokens' | 'runs' | 'latency';
type IssueFilter = 'all' | 'error' | 'warning';

interface DailyTelemetryPoint {
  label: string;
  fullDate: string;
  tokens: number;
  runs: number;
  latencyMs: number;
  issues: number;
}

interface AgentIssueItem {
  id: string;
  title: string;
  detail: string;
  severity: 'error' | 'warning';
  category: string;
  organization: string;
  occurredAt: string;
  tokensBurned: number;
  statusLabel: string;
}

interface AgentAnalyticsViewProps {
  agent: Agent;
  agentIndex: number;
  onBack: () => void;
  onConfigure: () => void;
}

const RANGE_OPTIONS = [
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: '90d', label: 'Last 90 days' },
];

const MODEL_COST_PER_1K: Record<string, number> = {
  'GPT-6': 0.028,
  'GPT-5.4': 0.014,
  'Claude Sonnet 4.6': 0.032,
  'Gemini 2.5 Pro': 0.021,
};

function hashSeed(input: string): number {
  return input
    .split('')
    .reduce((acc, ch, i) => acc + ch.charCodeAt(0) * (i + 1), 0);
}

function buildTelemetrySeries(
  agent: Agent,
  range: AnalyticsRange,
): DailyTelemetryPoint[] {
  const seed = hashSeed(agent.id + agent.name);
  const count = range === '7d' ? 7 : range === '30d' ? 14 : 18;
  const enabledToolsCount = (agent.tools ?? []).filter((t) => t.enabled).length;
  const baseRuns = 95 + (seed % 85) + enabledToolsCount * 18;
  const baseTokensPerRun = 260 + (seed % 140) + enabledToolsCount * 45;
  const baseLatency =
    (agent.modelConfig?.model === 'GPT-5.4'
      ? 720
      : agent.modelConfig?.model === 'Claude Sonnet 4.6'
        ? 1240
        : 1050) +
    enabledToolsCount * 140;

  return Array.from({ length: count }, (_, idx) => {
    const stepDays = range === '7d' ? 1 : range === '30d' ? 2 : 5;
    const offset = (idx - (count - 1)) * stepDays;
    const date = new Date(2026, 11, 8 + offset);
    const month = date.toLocaleString('en-US', { month: 'short' });
    const day = date.getDate();
    const isToday = idx === count - 1;

    const wave = Math.sin((idx + (seed % 5)) * 0.72) * 0.28 + 1;
    const scaleFactor = range === '7d' ? 1 : range === '30d' ? 1.85 : 3.9;
    const runs = Math.max(12, Math.round(baseRuns * wave * scaleFactor));
    const tokens = Math.round(
      runs * baseTokensPerRun * (0.9 + ((idx + seed) % 5) * 0.05),
    );
    const latencyMs = Math.round(
      baseLatency * (0.88 + Math.cos(idx + seed) * 0.14),
    );
    const issues = (idx + seed) % 4 === 0 ? 2 + ((idx + seed) % 3) : (idx + seed) % 2;

    return {
      label: isToday ? 'Today' : `${month} ${day}`,
      fullDate: isToday ? 'Dec 08, 2026' : `${month} ${String(day).padStart(2, '0')}, 2026`,
      tokens,
      runs,
      latencyMs,
      issues,
    };
  });
}

function buildIssuesList(agent: Agent): AgentIssueItem[] {
  const seed = hashSeed(agent.id);
  const firstTool =
    (agent.tools ?? []).find((t) => t.enabled)?.name ?? 'Knowledge Retrieval';
  const knowledgeName =
    agent.knowledgeSources?.[0]?.name ?? 'Workspace Context Pack';

  return [
    {
      id: `${agent.id}-iss-1`,
      title: `${firstTool} response timeout after 4.5s`,
      detail: `Retry succeeded on fallback pass while resolving external payload for ${agent.name}.`,
      severity: 'error',
      category: 'Tool Timeout',
      organization: 'VoltGrid Mobility',
      occurredAt: 'Today, 10:48 AM',
      tokensBurned: 1420 + (seed % 340),
      statusLabel: 'Auto-retried',
    },
    {
      id: `${agent.id}-iss-2`,
      title: `Low confidence grounding on "${knowledgeName}"`,
      detail:
        'Prompt requested Q4 tariff figures not present in indexed chunks; flagged uncertainty.',
      severity: 'warning',
      category: 'Knowledge Gap',
      organization: 'Kuro BioTech',
      occurredAt: 'Yesterday, 4:15 PM',
      tokensBurned: 980 + (seed % 210),
      statusLabel: 'Needs review',
    },
    {
      id: `${agent.id}-iss-3`,
      title: 'Rate limit threshold approached (88% of cap)',
      detail:
        'Burst concurrency from multi-city batch evaluation triggered temporary queue backoff.',
      severity: 'warning',
      category: 'Rate Limit',
      organization: 'FinBridge Systems',
      occurredAt: 'Dec 06, 2026',
      tokensBurned: 2150 + (seed % 400),
      statusLabel: 'Throttled',
    },
    {
      id: `${agent.id}-iss-4`,
      title: 'Structured JSON schema validation failed',
      detail:
        'Model output omitted required risk-tier key on first pass; regenerated cleanly on attempt 2.',
      severity: 'error',
      category: 'Schema Error',
      organization: 'Dhaka Cargo Link',
      occurredAt: 'Dec 04, 2026',
      tokensBurned: 1640 + (seed % 290),
      statusLabel: 'Resolved',
    },
  ];
}

export function AgentAnalyticsView({
  agent,
  agentIndex,
  onBack,
  onConfigure,
}: AgentAnalyticsViewProps) {
  const [range, setRange] = useState<AnalyticsRange>('7d');
  const [metricTab, setMetricTab] = useState<ChartMetricTab>('tokens');
  const [issueFilter, setIssueFilter] = useState<IssueFilter>('all');
  const [hoveredBarIdx, setHoveredBarIdx] = useState<number | null>(null);

  const series = useMemo(
    () => buildTelemetrySeries(agent, range),
    [agent, range],
  );
  const issuesList = useMemo(() => buildIssuesList(agent), [agent]);

  const totalRuns = series.reduce((sum, p) => sum + p.runs, 0);
  const totalTokensBurned = series.reduce((sum, p) => sum + p.tokens, 0);
  const totalIssues = series.reduce((sum, p) => sum + p.issues, 0);
  const avgLatencyMs = Math.round(
    series.reduce((sum, p) => sum + p.latencyMs, 0) / Math.max(series.length, 1),
  );
  const p95LatencyMs = Math.round(avgLatencyMs * 1.78);
  const successRate = Math.max(
    91.5,
    Math.min(99.6, Number((((totalRuns - totalIssues) / Math.max(totalRuns, 1)) * 100).toFixed(1))),
  );

  const modelName = agent.modelConfig?.model ?? 'GPT-6';
  const ratePer1k = MODEL_COST_PER_1K[modelName] ?? 0.025;
  const estimatedSpend = ((totalTokensBurned / 1000) * ratePer1k).toFixed(2);

  // Token burn breakdown
  const inputShare = 54;
  const contextShare = (agent.knowledgeSources?.length ?? 0) > 0 ? 27 : 14;
  const outputShare = 100 - inputShare - contextShare;

  const metricValues = series.map((p) =>
    metricTab === 'tokens'
      ? p.tokens
      : metricTab === 'runs'
        ? p.runs
        : p.latencyMs,
  );
  const maxMetricVal = Math.max(...metricValues, 1);

  const activeHoverPoint =
    hoveredBarIdx !== null
      ? series[hoveredBarIdx]
      : series[series.length - 1];

  const enabledTools = (agent.tools ?? []).filter((t) => t.enabled);
  const seed = hashSeed(agent.id);

  const topOrgs = [
    {
      name: 'VoltGrid Mobility',
      plan: 'Premium',
      runs: Math.round(totalRuns * 0.38),
      tokens: Math.round(totalTokensBurned * 0.39),
    },
    {
      name: 'Kuro BioTech',
      plan: 'Enterprise',
      runs: Math.round(totalRuns * 0.29),
      tokens: Math.round(totalTokensBurned * 0.31),
    },
    {
      name: 'FinBridge Systems',
      plan: 'Enterprise',
      runs: Math.round(totalRuns * 0.21),
      tokens: Math.round(totalTokensBurned * 0.19),
    },
    {
      name: 'Dhaka Cargo Link',
      plan: 'Basic',
      runs: Math.max(4, totalRuns - Math.round(totalRuns * 0.88)),
      tokens: Math.max(900, totalTokensBurned - Math.round(totalTokensBurned * 0.89)),
    },
  ];

  const filteredIssues =
    issueFilter === 'all'
      ? issuesList
      : issuesList.filter((item) => item.severity === issueFilter);

  const agentStatus = agent.status ?? 'published';

  // Reliability & donut segment calculations
  const succeededCount = Math.max(0, totalRuns - totalIssues);
  const retryCount = totalIssues > 0 ? Math.max(1, Math.round(totalIssues * 0.65)) : 0;
  const failedCount = Math.max(0, totalIssues - retryCount);
  const totalOutcomeCount = Math.max(succeededCount + retryCount + failedCount, 1);

  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const successDash = (succeededCount / totalOutcomeCount) * circumference;
  const retryDash = (retryCount / totalOutcomeCount) * circumference;
  const failedDash = (failedCount / totalOutcomeCount) * circumference;

  const succeededPct = ((succeededCount / totalOutcomeCount) * 100).toFixed(1);
  const retryPct = ((retryCount / totalOutcomeCount) * 100).toFixed(1);
  const failedPct = ((failedCount / totalOutcomeCount) * 100).toFixed(1);

  const promptTokens = Math.round((totalTokensBurned * inputShare) / 100);
  const contextTokens = Math.round((totalTokensBurned * contextShare) / 100);
  const outputTokens = Math.max(0, totalTokensBurned - promptTokens - contextTokens);

  const panelCls =
    'flex flex-col gap-4 rounded-[var(--radius-lg)] border-0 bg-surface px-5 py-[18px] shadow-[var(--shadow-card)]';
  const kpiCardCls =
    'flex flex-col gap-[6px] rounded-[var(--radius-lg)] border-0 bg-surface px-[18px] py-4 shadow-[var(--shadow-card)]';
  const segTabsCls =
    'inline-flex h-8 items-center gap-[2px] rounded-full border border-border-subtle bg-subtle p-[2px]';
  const segTabCls = (active: boolean) =>
    `inline-flex h-full cursor-pointer items-center gap-[5px] whitespace-nowrap rounded-full border-0 px-3 text-[12.5px] font-medium hover:text-text-primary ${
      active ? 'bg-surface text-text-primary' : 'bg-transparent text-text-muted'
    }`;

  return (
    <section className="flex flex-col gap-4">
      {/* Page Header */}
      <div className="mb-4 flex min-h-8 flex-wrap items-center justify-between gap-x-5 gap-y-3">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            className="-ml-1 inline-flex shrink-0 cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-text-secondary transition-colors duration-150 hover:text-text-primary"
            onClick={onBack}
            aria-label="Back to Agents"
            title="Back to Agents"
          >
            <ChevronLeft size={23} strokeWidth={1.75} />
          </button>

          <AgentAvatar
            name={agent.name}
            index={agentIndex}
            variant={agent.avatarVariant}
            avatarUrl={agent.avatarUrl}
            size={40}
          />

          <div className="flex min-w-0 flex-col gap-[3px]">
            <div className="flex flex-wrap items-center gap-[10px]">
              <h1 className="m-0 text-[20px] font-semibold leading-[1.25] tracking-[-0.025em] text-text-primary">
                {agent.name}
              </h1>
              <span className="inline-flex items-center gap-[6px] rounded-[6px] border border-border-default bg-surface px-[9px] py-[2px] text-[11.5px] font-medium leading-[1.45] text-text-primary">
                <span
                  className={`h-[6px] w-[6px] shrink-0 rounded-full ${
                    agentStatus === 'published'
                      ? 'bg-[#16a34a]'
                      : 'bg-[#d97706]'
                  }`}
                />
                {agentStatus === 'published' ? 'Published' : 'Draft'}
              </span>
            </div>
            <span className="text-[12px] capitalize text-text-muted">
              {agent.category ?? 'General Copilot'} · {modelName} ·{' '}
              {agent.visibility ?? 'team'} visibility
            </span>
          </div>
        </div>

        <div className="ml-auto flex flex-wrap items-center justify-end gap-2 max-md:ml-0 max-md:w-full max-md:justify-start">
          <FilterSelect
            ariaLabel="Analytics time range"
            value={range}
            options={RANGE_OPTIONS}
            onChange={(val) => {
              setRange(val as AnalyticsRange);
              setHoveredBarIdx(null);
            }}
          />

          <button
            type="button"
            className="inline-flex h-8 min-h-8 cursor-pointer items-center justify-center gap-[6px] whitespace-nowrap rounded-[var(--radius-md)] border border-border-default bg-surface px-3 py-0 text-[13px] font-medium leading-none text-text-primary"
            onClick={onConfigure}
          >
            <Settings2 size={14} strokeWidth={1.85} />
            Configure
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-4 gap-[14px] max-[1024px]:grid-cols-2 max-md:grid-cols-1">
        <div className={kpiCardCls}>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] text-text-muted">Total Runs</span>
            <span className="inline-flex h-[26px] w-[26px] items-center justify-center rounded-[7px] bg-[#eaf2ff] text-[#0b66e4]">
              <Activity size={14} strokeWidth={1.9} />
            </span>
          </div>
          <div className="text-[22px] font-semibold leading-[1.2] tracking-[-0.025em] text-text-primary tabular-nums">
            {totalRuns.toLocaleString()}
          </div>
          <div className="text-[11.5px] text-text-muted">
            <span className="font-semibold text-[#16a34a]">+12.4%</span> vs
            prior period
          </div>
        </div>

        <div className={kpiCardCls}>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] text-text-muted">Success Rate</span>
            <span className="inline-flex h-[26px] w-[26px] items-center justify-center rounded-[7px] bg-[#eafaf1] text-[#16a34a]">
              <CheckCircle2 size={14} strokeWidth={1.9} />
            </span>
          </div>
          <div className="text-[22px] font-semibold leading-[1.2] tracking-[-0.025em] text-text-primary tabular-nums">
            {successRate}%
          </div>
          <div className="text-[11.5px] text-text-muted">
            {totalIssues} issue{totalIssues === 1 ? '' : 's'} flagged in{' '}
            {range}
          </div>
        </div>

        <div className={kpiCardCls}>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] text-text-muted">Avg. Latency</span>
            <span className="inline-flex h-[26px] w-[26px] items-center justify-center rounded-[7px] bg-subtle text-navy">
              <Clock size={14} strokeWidth={1.9} />
            </span>
          </div>
          <div className="text-[22px] font-semibold leading-[1.2] tracking-[-0.025em] text-text-primary tabular-nums">
            {(avgLatencyMs / 1000).toFixed(2)}s
          </div>
          <div className="text-[11.5px] text-text-muted">
            P95: {(p95LatencyMs / 1000).toFixed(2)}s · Streaming{' '}
            {agent.modelConfig?.streaming === false ? 'Off' : 'On'}
          </div>
        </div>

        <div className={kpiCardCls}>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] text-text-muted">Tokens Burned</span>
            <span className="inline-flex h-[26px] w-[26px] items-center justify-center rounded-[7px] bg-[#fef3c7] text-[#d97706]">
              <Flame size={14} strokeWidth={1.9} />
            </span>
          </div>
          <div className="text-[22px] font-semibold leading-[1.2] tracking-[-0.025em] text-text-primary tabular-nums">
            {totalTokensBurned.toLocaleString()}
          </div>
          <div className="text-[11.5px] text-text-muted">
            Est. cost{' '}
            <strong className="font-semibold text-text-primary">
              ${estimatedSpend}
            </strong>{' '}
            ({modelName})
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] items-stretch gap-4 max-[1024px]:grid-cols-1">
        {/* Main Telemetry Bar Chart */}
        <div className={panelCls}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="m-0 text-[14.5px] font-semibold text-text-primary">
                Usage &amp; Tokens Burned
              </h2>
              <p className="mt-[3px] mb-0 text-[12px] text-text-muted">
                {activeHoverPoint.fullDate}:{' '}
                <strong className="font-semibold text-text-primary">
                  {metricTab === 'tokens'
                    ? `${activeHoverPoint.tokens.toLocaleString()} tokens`
                    : metricTab === 'runs'
                      ? `${activeHoverPoint.runs.toLocaleString()} runs`
                      : `${activeHoverPoint.latencyMs} ms avg`}
                </strong>
              </p>
            </div>

            <div className={segTabsCls} role="tablist">
              {(
                [
                  { id: 'tokens', label: 'Tokens' },
                  { id: 'runs', label: 'Runs' },
                  { id: 'latency', label: 'Latency' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={metricTab === tab.id}
                  className={segTabCls(metricTab === tab.id)}
                  onClick={() => setMetricTab(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div
            className="flex h-[184px] items-stretch gap-3 pt-[6px]"
            onMouseLeave={() => setHoveredBarIdx(null)}
          >
            <div
              className="flex min-w-[44px] flex-col justify-between pb-5 text-right text-[11px] text-text-muted tabular-nums"
              aria-hidden="true"
            >
              <span>
                {metricTab === 'latency'
                  ? `${maxMetricVal}ms`
                  : maxMetricVal.toLocaleString()}
              </span>
              <span>
                {metricTab === 'latency'
                  ? `${Math.round(maxMetricVal / 2)}ms`
                  : Math.round(maxMetricVal / 2).toLocaleString()}
              </span>
              <span>0</span>
            </div>

            <div className="relative flex min-w-0 flex-1 flex-col">
              <div
                className="pointer-events-none absolute inset-x-0 top-0 bottom-5 flex flex-col justify-between"
                aria-hidden="true"
              >
                <span className="w-full border-b border-dashed border-border-subtle" />
                <span className="w-full border-b border-dashed border-border-subtle" />
                <span className="w-full border-b border-dashed border-border-subtle" />
              </div>

              <div
                className="relative z-1 grid flex-1 gap-2"
                style={{
                  gridTemplateColumns: `repeat(${series.length}, minmax(0, 1fr))`,
                }}
              >
                {series.map((point, idx) => {
                  const val =
                    metricTab === 'tokens'
                      ? point.tokens
                      : metricTab === 'runs'
                        ? point.runs
                        : point.latencyMs;
                  const pct = Math.max(10, Math.round((val / maxMetricVal) * 100));
                  const isHighlighted =
                    hoveredBarIdx === idx ||
                    (hoveredBarIdx === null && idx === series.length - 1);

                  return (
                    <div
                      key={`${range}-${point.fullDate}`}
                      className="flex min-w-0 cursor-pointer flex-col items-center gap-[6px]"
                      onMouseEnter={() => setHoveredBarIdx(idx)}
                      title={`${point.fullDate}: ${val.toLocaleString()}`}
                    >
                      <div className="flex w-full flex-1 items-end justify-center">
                        <div
                          className={`w-full max-w-[30px] rounded-t-[6px] rounded-b-[2px] transition-[background-color,height] duration-140 ${
                            isHighlighted
                              ? 'bg-gradient-to-b from-[#0b66e4] to-navy'
                              : 'bg-[#dbeafe]'
                          }`}
                          style={{ height: `${pct}%` }}
                        />
                      </div>
                      <span
                        className={`h-[14px] whitespace-nowrap text-[10.5px] leading-[14px] ${
                          isHighlighted
                            ? 'font-semibold text-text-primary'
                            : 'text-text-muted'
                        }`}
                      >
                        {series.length <= 8 || idx % 3 === 0 || idx === series.length - 1
                          ? point.label
                          : ''}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Performance & Token Breakdown */}
        <div className={panelCls}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="m-0 text-[14.5px] font-semibold text-text-primary">
                Reliability &amp; Token Mix
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-[18px]">
            <div className="relative h-[116px] w-[116px] shrink-0">
              <svg width="116" height="116" viewBox="0 0 116 116" aria-hidden="true">
                <circle
                  cx="58"
                  cy="58"
                  r={radius}
                  fill="none"
                  stroke="#eef2f7"
                  strokeWidth="11"
                />
                <circle
                  cx="58"
                  cy="58"
                  r={radius}
                  fill="none"
                  stroke="#0b66e4"
                  strokeWidth="11"
                  strokeDasharray={`${successDash} ${circumference}`}
                  strokeDashoffset={0}
                  transform="rotate(-90 58 58)"
                />
                {retryDash > 0 && (
                  <circle
                    cx="58"
                    cy="58"
                    r={radius}
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth="11"
                    strokeDasharray={`${retryDash} ${circumference}`}
                    strokeDashoffset={-successDash}
                    transform="rotate(-90 58 58)"
                  />
                )}
                {failedDash > 0 && (
                  <circle
                    cx="58"
                    cy="58"
                    r={radius}
                    fill="none"
                    stroke="#ef4444"
                    strokeWidth="11"
                    strokeDasharray={`${failedDash} ${circumference}`}
                    strokeDashoffset={-(successDash + retryDash)}
                    transform="rotate(-90 58 58)"
                  />
                )}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-[1px]">
                <span className="text-[18px] font-semibold leading-[1.1] tracking-[-0.02em] text-text-primary tabular-nums">
                  {successRate}%
                </span>
                <span className="text-[10.5px] font-semibold text-[#16a34a]">
                  Healthy
                </span>
              </div>
            </div>

            <div className="flex min-w-0 flex-1 flex-col gap-[7px]">
              <div className="flex items-center gap-2 rounded-[8px] border border-border-subtle bg-[var(--bg-sidebar)] px-[10px] py-[7px] text-[12px]">
                <span className="h-2 w-2 shrink-0 rounded-full bg-[#0b66e4]" />
                <span className="min-w-0 flex-1 truncate font-medium text-text-secondary">
                  Succeeded
                </span>
                <span className="text-[11px] text-text-muted tabular-nums">
                  {succeededPct}%
                </span>
                <span className="min-w-[30px] text-right font-semibold text-text-primary tabular-nums">
                  {succeededCount.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center gap-2 rounded-[8px] border border-border-subtle bg-[var(--bg-sidebar)] px-[10px] py-[7px] text-[12px]">
                <span className="h-2 w-2 shrink-0 rounded-full bg-[#f59e0b]" />
                <span className="min-w-0 flex-1 truncate font-medium text-text-secondary">
                  Retries / Warnings
                </span>
                <span className="text-[11px] text-text-muted tabular-nums">
                  {retryPct}%
                </span>
                <span className="min-w-[30px] text-right font-semibold text-text-primary tabular-nums">
                  {retryCount.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center gap-2 rounded-[8px] border border-border-subtle bg-[var(--bg-sidebar)] px-[10px] py-[7px] text-[12px]">
                <span className="h-2 w-2 shrink-0 rounded-full bg-[#ef4444]" />
                <span className="min-w-0 flex-1 truncate font-medium text-text-secondary">
                  Failed Calls
                </span>
                <span className="text-[11px] text-text-muted tabular-nums">
                  {failedPct}%
                </span>
                <span className="min-w-[30px] text-right font-semibold text-text-primary tabular-nums">
                  {failedCount.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-auto flex flex-col gap-[10px] border-t border-border-subtle pt-[14px]">
            <div className="flex items-center justify-between">
              <span className="text-[12.5px] font-semibold text-text-primary">
                Token Burn Breakdown
              </span>
              <span className="rounded-[6px] border border-[#dbe7fb] bg-[#f4f8ff] px-2 py-[2px] text-[11.5px] font-semibold text-[#0b66e4] tabular-nums">
                {totalTokensBurned.toLocaleString()} total
              </span>
            </div>

            <div
              className="flex h-[10px] gap-[3px] overflow-hidden rounded-full"
              aria-hidden="true"
            >
              <span
                className="rounded-l-full rounded-r-[2px] bg-navy"
                style={{ width: `${inputShare}%` }}
                title={`Prompt: ${promptTokens.toLocaleString()} tokens (${inputShare}%)`}
              />
              <span
                className="rounded-[2px] bg-[#0b66e4]"
                style={{ width: `${contextShare}%` }}
                title={`Knowledge: ${contextTokens.toLocaleString()} tokens (${contextShare}%)`}
              />
              <span
                className="rounded-l-[2px] rounded-r-full bg-[#60a5fa]"
                style={{ width: `${outputShare}%` }}
                title={`Output: ${outputTokens.toLocaleString()} tokens (${outputShare}%)`}
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="flex flex-col gap-[2px] rounded-[8px] border border-border-subtle bg-[var(--bg-sidebar)] px-[10px] py-2">
                <div className="flex items-center gap-[6px]">
                  <span className="h-[7px] w-[7px] shrink-0 rounded-full bg-navy" />
                  <span className="text-[11px] text-text-muted">Prompt</span>
                </div>
                <div className="text-[13px] font-semibold text-text-primary tabular-nums">
                  {promptTokens.toLocaleString()}
                </div>
                <div className="text-[11px] text-text-muted tabular-nums">
                  {inputShare}%
                </div>
              </div>

              <div className="flex flex-col gap-[2px] rounded-[8px] border border-border-subtle bg-[var(--bg-sidebar)] px-[10px] py-2">
                <div className="flex items-center gap-[6px]">
                  <span className="h-[7px] w-[7px] shrink-0 rounded-full bg-[#0b66e4]" />
                  <span className="text-[11px] text-text-muted">Knowledge</span>
                </div>
                <div className="text-[13px] font-semibold text-text-primary tabular-nums">
                  {contextTokens.toLocaleString()}
                </div>
                <div className="text-[11px] text-text-muted tabular-nums">
                  {contextShare}%
                </div>
              </div>

              <div className="flex flex-col gap-[2px] rounded-[8px] border border-border-subtle bg-[var(--bg-sidebar)] px-[10px] py-2">
                <div className="flex items-center gap-[6px]">
                  <span className="h-[7px] w-[7px] shrink-0 rounded-full bg-[#60a5fa]" />
                  <span className="text-[11px] text-text-muted">Output</span>
                </div>
                <div className="text-[13px] font-semibold text-text-primary tabular-nums">
                  {outputTokens.toLocaleString()}
                </div>
                <div className="text-[11px] text-text-muted tabular-nums">
                  {outputShare}%
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tools & Organization Usage */}
      <div className="grid grid-cols-2 items-stretch gap-4 max-[1024px]:grid-cols-1">
        <div className={panelCls}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="m-0 text-[14.5px] font-semibold text-text-primary">
                Tool Performance
              </h2>
            </div>
          </div>

          {enabledTools.length === 0 ? (
            <div className="py-5 text-[12.5px] text-text-muted">
              No external tools enabled on this agent.
            </div>
          ) : (
            <div className="flex flex-col">
              {enabledTools.map((tool, i) => {
                const calls = Math.round(
                  totalRuns * (0.42 - i * 0.11 > 0.12 ? 0.42 - i * 0.11 : 0.18),
                );
                const toolLatency = 290 + ((seed + i * 73) % 310);
                const toolOkRate = (98.2 + ((seed + i) % 14) * 0.1).toFixed(1);
                return (
                  <div
                    key={tool.id}
                    className="flex items-center justify-between gap-3 border-b border-border-subtle py-[10px] first:pt-0 last:border-b-0 last:pb-0"
                  >
                    <div className="flex min-w-0 items-center gap-[10px]">
                      <span className="inline-flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[8px] bg-[#f4f8ff] text-[#0b66e4]">
                        <Wrench size={14} strokeWidth={1.8} />
                      </span>
                      <div>
                        <div className="text-[13px] font-semibold text-text-primary">
                          {tool.name}
                        </div>
                        <div className="text-[11.5px] text-text-muted">
                          {tool.scope ?? 'Default scope'} · {toolLatency}ms avg
                        </div>
                      </div>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-[2px]">
                      <span className="text-[12.5px] font-semibold text-text-primary tabular-nums">
                        {calls.toLocaleString()} calls
                      </span>
                      <span className="text-[11.5px] text-text-muted">
                        {toolOkRate}% ok
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className={panelCls}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="m-0 text-[14.5px] font-semibold text-text-primary">
                Top Consuming Organizations
              </h2>
            </div>
          </div>

          <div className="flex flex-col">
            {topOrgs.map((org) => (
              <div
                key={org.name}
                className="flex items-center justify-between gap-3 border-b border-border-subtle py-[10px] first:pt-0 last:border-b-0 last:pb-0"
              >
                <div>
                  <div className="text-[13px] font-semibold text-text-primary">
                    {org.name}
                  </div>
                  <div className="text-[11.5px] text-text-muted">
                    {org.plan} plan · {org.runs.toLocaleString()} runs
                  </div>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-[2px]">
                  <span className="text-[12.5px] font-semibold text-text-primary tabular-nums">
                    {org.tokens.toLocaleString()} tokens
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Issues & Alerts Table */}
      <div className={panelCls}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="m-0 text-[14.5px] font-semibold text-text-primary">
              Issues &amp; Guardrail Events
            </h2>
          </div>

          <div className={segTabsCls} role="tablist">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'error', label: 'Errors' },
                { id: 'warning', label: 'Warnings' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={issueFilter === tab.id}
                className={segTabCls(issueFilter === tab.id)}
                onClick={() => setIssueFilter(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-[10px]">
          {filteredIssues.map((issue) => (
            <div
              key={issue.id}
              className="grid grid-cols-[minmax(0,1fr)_530px] items-center gap-x-7 gap-y-4 rounded-[var(--radius-md)] border border-border-subtle bg-[var(--bg-sidebar)] px-[18px] py-4 max-[1024px]:grid-cols-1 max-[1024px]:gap-[14px]"
            >
              <div className="flex min-w-0 items-start gap-[14px]">
                <span
                  className={`mt-[2px] inline-flex shrink-0 items-center justify-center ${
                    issue.severity === 'error'
                      ? 'text-[#dc2626]'
                      : 'text-[#d97706]'
                  }`}
                  aria-hidden="true"
                >
                  <AlertTriangle size={16} strokeWidth={1.9} />
                </span>
                <div className="flex min-w-0 flex-col gap-[5px]">
                  <span className="text-[13.5px] font-semibold leading-[1.4] text-text-primary">
                    {issue.title}
                  </span>
                  <p className="m-0 max-w-[560px] text-[12.5px] leading-normal text-text-secondary">
                    {issue.detail}
                  </p>
                </div>
              </div>

              <div className="grid w-[530px] shrink-0 grid-cols-[145px_98px_116px_124px] items-center gap-x-4 gap-y-3 max-[1024px]:w-full max-[1024px]:grid-cols-4 max-md:grid-cols-2">
                <div className="flex min-w-0 flex-col gap-[2px]">
                  <span className="whitespace-nowrap text-[11px] text-text-muted">
                    Organization
                  </span>
                  <span className="truncate text-[12.5px] font-medium text-text-primary">
                    {issue.organization}
                  </span>
                </div>
                <div className="flex min-w-0 flex-col gap-[2px]">
                  <span className="whitespace-nowrap text-[11px] text-text-muted">
                    Tokens burned
                  </span>
                  <span className="truncate text-[12.5px] font-medium text-text-primary">
                    {issue.tokensBurned.toLocaleString()}
                  </span>
                </div>
                <div className="flex min-w-0 flex-col gap-[2px]">
                  <span className="whitespace-nowrap text-[11px] text-text-muted">
                    Status
                  </span>
                  <span className="inline-flex w-fit items-center gap-[6px] rounded-[6px] border border-border-default bg-surface px-2 py-[2px] text-[11.5px] font-medium text-text-primary">
                    <span
                      className={`h-[6px] w-[6px] shrink-0 rounded-full ${
                        issue.statusLabel === 'Resolved' ||
                        issue.statusLabel === 'Auto-retried'
                          ? 'bg-[#16a34a]'
                          : 'bg-[#d97706]'
                      }`}
                    />
                    {issue.statusLabel}
                  </span>
                </div>
                <div className="flex min-w-0 flex-col gap-[2px]">
                  <span className="whitespace-nowrap text-[11px] text-text-muted">
                    Occurred
                  </span>
                  <span className="truncate text-[12.5px] font-medium text-text-primary">
                    {issue.occurredAt}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
