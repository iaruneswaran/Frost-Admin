import { useMemo, useState, type ReactNode } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Flame,
  RotateCcw,
  Wrench,
  XCircle,
} from 'lucide-react';
import type { Agent } from '../types';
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
  agentName: string;
  title: string;
  detail: string;
  severity: 'error' | 'warning';
  category: string;
  organization: string;
  occurredAt: string;
  tokensBurned: number;
  statusLabel: string;
}

interface AgentMetricsViewProps {
  agents: Agent[];
}

const ALL_AGENTS = 'all';

/** Organization blocks, darkest for the largest consumer (matches the token mix colors). */
const ORG_COLORS = ['#0a1f47', '#0b66e4', '#93c5fd', '#dbeafe'];
const ORG_RADIUS = 56;
const ORG_CIRCUMFERENCE = 2 * Math.PI * ORG_RADIUS;

function formatCompactTokens(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1000) return `${Math.round(value / 1000)}K`;
  return value.toLocaleString();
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
  // One point per day: 7, 30 or 90 bars.
  const count = range === '7d' ? 7 : range === '30d' ? 30 : 90;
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
    const offset = idx - (count - 1);
    const date = new Date(2026, 11, 8 + offset);
    const month = date.toLocaleString('en-US', { month: 'short' });
    const day = date.getDate();
    const isToday = idx === count - 1;

    // Keyed to the calendar day (not the bar position) so a day shows the
    // same numbers in every range.
    const dayKey = offset + 900 + seed;
    const wave = Math.sin((offset + (seed % 5)) * 0.72) * 0.28 + 1;
    const runs = Math.max(12, Math.round(baseRuns * wave));
    const tokens = Math.round(
      runs * baseTokensPerRun * (0.9 + (dayKey % 5) * 0.05),
    );
    const latencyMs = Math.round(
      baseLatency * (0.88 + Math.cos(offset + seed) * 0.14),
    );
    const issues = dayKey % 4 === 0 ? 2 + (dayKey % 3) : dayKey % 2;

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
      agentName: agent.name,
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
      agentName: agent.name,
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
      agentName: agent.name,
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
      agentName: agent.name,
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

/** Usage, reliability and cost metrics across all agents or one selected agent. */
export function AgentMetricsView({ agents }: AgentMetricsViewProps) {
  const [selectedAgentId, setSelectedAgentId] = useState(ALL_AGENTS);
  const [range, setRange] = useState<AnalyticsRange>('7d');
  const [metricTab, setMetricTab] = useState<ChartMetricTab>('tokens');
  const [issueFilter, setIssueFilter] = useState<IssueFilter>('all');
  const [hoveredBarIdx, setHoveredBarIdx] = useState<number | null>(null);
  const [hoveredOrgIdx, setHoveredOrgIdx] = useState<number | null>(null);

  const singleAgent =
    selectedAgentId === ALL_AGENTS
      ? null
      : (agents.find((a) => a.id === selectedAgentId) ?? null);
  const selectedAgents = useMemo(
    () => (singleAgent ? [singleAgent] : agents),
    [singleAgent, agents],
  );

  // Per-agent series, then summed into one series for the page.
  const agentStats = useMemo(
    () =>
      selectedAgents.map((agent) => {
        const agentSeries = buildTelemetrySeries(agent, range);
        const tokens = agentSeries.reduce((sum, p) => sum + p.tokens, 0);
        const rate =
          MODEL_COST_PER_1K[agent.modelConfig?.model ?? 'GPT-6'] ?? 0.025;
        return {
          agent,
          series: agentSeries,
          runs: agentSeries.reduce((sum, p) => sum + p.runs, 0),
          tokens,
          spend: (tokens / 1000) * rate,
        };
      }),
    [selectedAgents, range],
  );

  const series = useMemo<DailyTelemetryPoint[]>(() => {
    if (agentStats.length === 0) return [];
    return agentStats[0].series.map((point, idx) => ({
      ...point,
      tokens: agentStats.reduce((sum, st) => sum + st.series[idx].tokens, 0),
      runs: agentStats.reduce((sum, st) => sum + st.series[idx].runs, 0),
      issues: agentStats.reduce((sum, st) => sum + st.series[idx].issues, 0),
      latencyMs: Math.round(
        agentStats.reduce((sum, st) => sum + st.series[idx].latencyMs, 0) /
          agentStats.length,
      ),
    }));
  }, [agentStats]);

  const issuesList = useMemo(
    () => selectedAgents.flatMap((agent) => buildIssuesList(agent)).slice(0, 8),
    [selectedAgents],
  );

  const agentOptions = [
    { value: ALL_AGENTS, label: 'All agents' },
    ...agents.map((agent) => ({ value: agent.id, label: agent.name })),
  ];

  const header = (
    <div className="flex min-h-[32px] flex-wrap items-center justify-between gap-x-5 gap-y-3">
      <h1 className="m-0 text-[20px] font-semibold leading-[1.25] tracking-[-0.025em] text-text-primary">
        Agent Metric
      </h1>
      <div className="ml-auto flex flex-wrap items-center justify-end gap-[8px] max-md:ml-0 max-md:w-full max-md:justify-start">
        <FilterSelect
          ariaLabel="Agent"
          value={selectedAgentId}
          options={agentOptions}
          onChange={(val) => {
            setSelectedAgentId(val);
            setHoveredBarIdx(null);
          }}
        />
        <FilterSelect
          ariaLabel="Time range"
          value={range}
          options={RANGE_OPTIONS}
          onChange={(val) => {
            setRange(val as AnalyticsRange);
            setHoveredBarIdx(null);
          }}
        />
      </div>
    </div>
  );

  if (series.length === 0) {
    return (
      <section className="flex flex-col gap-4">
        {header}
        <div className="rounded-[var(--radius-lg)] bg-surface px-6 py-12 text-center text-[13.5px] text-text-muted shadow-[var(--shadow-card)]">
          No agents yet. Create an agent to see its metrics here.
        </div>
      </section>
    );
  }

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

  const modelName = singleAgent
    ? (singleAgent.modelConfig?.model ?? 'GPT-6')
    : `${agents.length} agent${agents.length === 1 ? '' : 's'}`;
  const estimatedSpend = agentStats
    .reduce((sum, st) => sum + st.spend, 0)
    .toFixed(2);

  // Token burn breakdown
  const inputShare = 54;
  const contextShare = selectedAgents.some(
    (a) => (a.knowledgeSources?.length ?? 0) > 0,
  )
    ? 27
    : 14;
  const outputShare = 100 - inputShare - contextShare;

  const metricValues = series.map((p) =>
    metricTab === 'tokens'
      ? p.tokens
      : metricTab === 'runs'
        ? p.runs
        : p.latencyMs,
  );
  const maxMetricVal = Math.max(...metricValues, 1);
  // Label every day for 7 bars, every 5th for 30, every 15th for 90 (counted back from today).
  const axisLabelStep = series.length > 60 ? 15 : series.length > 10 ? 5 : 1;

  const activeHoverPoint =
    hoveredBarIdx !== null
      ? series[hoveredBarIdx]
      : series[series.length - 1];

  const enabledTools = Array.from(
    new Map(
      selectedAgents
        .flatMap((a) => a.tools ?? [])
        .filter((t) => t.enabled)
        .map((t) => [t.id, t]),
    ).values(),
  );
  const seed = hashSeed(singleAgent?.id ?? ALL_AGENTS);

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

  const orgTokenTotal = Math.max(
    topOrgs.reduce((sum, org) => sum + org.tokens, 0),
    1,
  );
  const hoveredOrg = hoveredOrgIdx !== null ? topOrgs[hoveredOrgIdx] : null;
  const orgShare = (org: (typeof topOrgs)[number]) =>
    Math.round((org.tokens / orgTokenTotal) * 100);

  // Treemap: the largest org takes its share of the space, the rest split the
  // remainder, alternating row/column, so each block's area matches its share.
  const renderOrgTreemap = (
    start: number,
    direction: 'row' | 'col',
  ): ReactNode => {
    const org = topOrgs[start];
    const restTokens = topOrgs
      .slice(start + 1)
      .reduce((sum, o) => sum + o.tokens, 0);
    const isLight = start >= 2;
    const block = (
      <div
        key={org.name}
        className={`flex min-h-0 min-w-0 flex-col justify-between overflow-hidden rounded-[8px] p-[10px] ${
          isLight ? 'text-text-primary' : 'text-white'
        }`}
        style={{
          flexGrow: org.tokens,
          flexBasis: 0,
          backgroundColor: ORG_COLORS[start % ORG_COLORS.length],
        }}
        onMouseEnter={() => setHoveredOrgIdx(start)}
        title={`${org.name}: ${org.tokens.toLocaleString()} tokens · ${org.runs.toLocaleString()} runs`}
      >
        <span className="flex min-w-0 flex-col">
          <span className="line-clamp-2 text-[12.5px] font-semibold leading-[1.3]">
            {org.name}
          </span>
          <span
            className={`truncate text-[11px] ${isLight ? 'text-text-muted' : 'text-white/70'}`}
          >
            {org.plan} plan
          </span>
        </span>
        <span className="flex min-w-0 items-baseline gap-[6px]">
          <span className="text-[18px] font-semibold leading-none tracking-[-0.02em] tabular-nums">
            {orgShare(org)}%
          </span>
          <span
            className={`truncate text-[11px] tabular-nums ${isLight ? 'text-text-muted' : 'text-white/70'}`}
          >
            {formatCompactTokens(org.tokens)}
          </span>
        </span>
      </div>
    );
    if (restTokens === 0) return block;
    return (
      <div
        className={`flex min-h-0 min-w-0 flex-1 gap-[3px] ${direction === 'row' ? 'flex-row' : 'flex-col'}`}
        style={start === 0 ? undefined : { flexGrow: org.tokens + restTokens, flexBasis: 0 }}
      >
        {block}
        {renderOrgTreemap(start + 1, direction === 'row' ? 'col' : 'row')}
      </div>
    );
  };

  const filteredIssues =
    issueFilter === 'all'
      ? issuesList
      : issuesList.filter((item) => item.severity === issueFilter);

  // Reliability & donut segment calculations
  const succeededCount = Math.max(0, totalRuns - totalIssues);
  const retryCount = totalIssues > 0 ? Math.max(1, Math.round(totalIssues * 0.65)) : 0;
  const failedCount = Math.max(0, totalIssues - retryCount);

  const healthColor =
    successRate >= 97 ? '#16a34a' : successRate >= 90 ? '#d97706' : '#dc2626';

  const promptTokens = Math.round((totalTokensBurned * inputShare) / 100);
  const contextTokens = Math.round((totalTokensBurned * contextShare) / 100);
  const outputTokens = Math.max(0, totalTokensBurned - promptTokens - contextTokens);

  const tokenMixSegments = (() => {
    const parts = [
      {
        label: 'Prompt',
        hint: 'Instructions and user messages',
        tokens: promptTokens,
        share: inputShare,
        color: '#0a1f47',
      },
      {
        label: 'Knowledge',
        hint: 'Read from connected sources',
        tokens: contextTokens,
        share: contextShare,
        color: '#0b66e4',
      },
      {
        label: 'Output',
        hint: 'Replies written by the agent',
        tokens: outputTokens,
        share: outputShare,
        color: '#60a5fa',
      },
    ];
    let offset = 0;
    return parts.map((part) => {
      const length = (part.share / 100) * ORG_CIRCUMFERENCE;
      const seg = { ...part, offset, dash: Math.max(length - 2, 1) };
      offset += length;
      return seg;
    });
  })();

  const panelCls =
    'flex flex-col gap-4 rounded-[var(--radius-lg)] border-0 bg-surface px-5 py-[18px] shadow-[var(--shadow-card)]';
  const kpiCardCls =
    'flex flex-col gap-[6px] rounded-[var(--radius-lg)] border-0 bg-surface px-[18px] py-4 shadow-[var(--shadow-card)]';
  const segTabsCls =
    'inline-flex h-[32px] items-center gap-[2px] rounded-full border border-border-subtle bg-subtle p-[2px]';
  const segTabCls = (active: boolean) =>
    `inline-flex h-full cursor-pointer items-center gap-[5px] whitespace-nowrap rounded-full border-0 px-3 text-[12.5px] font-medium hover:text-text-primary ${
      active ? 'bg-surface text-text-primary' : 'bg-transparent text-text-muted'
    }`;

  return (
    <section className="flex flex-col gap-4">
      {header}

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
            P95: {(p95LatencyMs / 1000).toFixed(2)}s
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
      <div className="grid grid-cols-2 items-stretch gap-4 max-[1024px]:grid-cols-1">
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
                className="relative z-1 grid flex-1"
                style={{
                  gridTemplateColumns: `repeat(${series.length}, minmax(0, 1fr))`,
                  columnGap: series.length > 60 ? 2 : series.length > 10 ? 4 : 8,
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
                          className={`w-full max-w-[30px] transition-[background-color,height] duration-140 ${
                            series.length > 60
                              ? 'rounded-t-[1px]'
                              : series.length > 10
                                ? 'rounded-t-[3px] rounded-b-[1px]'
                                : 'rounded-t-[6px] rounded-b-[2px]'
                          } ${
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
                        {(series.length - 1 - idx) % axisLabelStep === 0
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

        {/* Top Consuming Organizations: treemap, block area = share of tokens */}
        <div className={panelCls}>
          <div>
            <h2 className="m-0 text-[14.5px] font-semibold text-text-primary">
              Top Consuming Organizations
            </h2>
            <p className="mt-[3px] mb-0 text-[12px] text-text-muted">
              {hoveredOrg ? (
                <>
                  {hoveredOrg.name}:{' '}
                  <strong className="font-semibold text-text-primary">
                    {hoveredOrg.tokens.toLocaleString()} tokens
                  </strong>{' '}
                  · {hoveredOrg.runs.toLocaleString()} runs ·{' '}
                  {hoveredOrg.plan} plan
                </>
              ) : (
                <>
                  <strong className="font-semibold text-text-primary">
                    {topOrgs[0].name}
                  </strong>{' '}
                  uses the most: {orgShare(topOrgs[0])}% of{' '}
                  {formatCompactTokens(orgTokenTotal)} tokens
                </>
              )}
            </p>
          </div>

          <div
            className="flex min-h-[210px] flex-1"
            onMouseLeave={() => setHoveredOrgIdx(null)}
          >
            {renderOrgTreemap(0, 'row')}
          </div>
        </div>
      </div>

      {/* Reliability & Tool Performance */}
      <div className="grid grid-cols-2 items-stretch gap-4 max-[1024px]:grid-cols-1">
        {/* Reliability & Token Mix */}
        <div className={`${panelCls} @container`}>
          <h2 className="m-0 text-[14.5px] font-semibold text-text-primary">
            Reliability &amp; Token Mix
          </h2>

          {/* Run outcomes: success-rate gauge + plain counts */}
          <div className="flex flex-col items-center gap-4 @[420px]:flex-row @[420px]:items-center @[420px]:gap-6">
            <div className="relative h-[96px] w-[172px] shrink-0">
              <svg width="172" height="96" viewBox="0 0 172 96" aria-hidden="true">
                <path
                  d="M 16 86 A 70 70 0 0 1 156 86"
                  fill="none"
                  stroke="#eef2f7"
                  strokeWidth="13"
                  strokeLinecap="round"
                />
                <path
                  d="M 16 86 A 70 70 0 0 1 156 86"
                  fill="none"
                  stroke={healthColor}
                  strokeWidth="13"
                  strokeLinecap="round"
                  pathLength={100}
                  strokeDasharray={`${successRate} 100`}
                />
              </svg>
              <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-[1px]">
                <span className="text-[22px] font-semibold leading-[1.1] tracking-[-0.025em] text-text-primary tabular-nums">
                  {successRate}%
                </span>
                <span className="text-[11px] text-text-muted">success rate</span>
              </div>
            </div>

            <div className="flex min-w-0 flex-1 flex-col gap-[10px] self-stretch">
              <p className="m-0 text-[12.5px] leading-[1.5] text-text-secondary">
                <strong className="font-semibold text-text-primary">
                  {succeededCount.toLocaleString()} of {totalRuns.toLocaleString()}
                </strong>{' '}
                runs finished without a problem.
              </p>
              <div className="grid grid-cols-3 gap-2">
                {[
                  {
                    label: 'Succeeded',
                    value: succeededCount,
                    icon: <CheckCircle2 size={14} strokeWidth={2} />,
                    tone: 'text-[#16a34a]',
                  },
                  {
                    label: 'Retried',
                    value: retryCount,
                    icon: <RotateCcw size={14} strokeWidth={2} />,
                    tone: 'text-[#d97706]',
                  },
                  {
                    label: 'Failed',
                    value: failedCount,
                    icon: <XCircle size={14} strokeWidth={2} />,
                    tone: 'text-[#dc2626]',
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex min-w-0 flex-col gap-[3px] rounded-[8px] bg-[var(--bg-sidebar)] px-[10px] py-2"
                  >
                    <span className={`inline-flex items-center gap-[5px] text-[11px] font-medium ${item.tone}`}>
                      {item.icon}
                      <span className="text-text-muted">{item.label}</span>
                    </span>
                    <span className="text-[15px] font-semibold text-text-primary tabular-nums">
                      {item.value.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Token mix: donut + explained legend */}
          <div className="mt-auto flex flex-col gap-3 border-t border-border-subtle pt-[14px]">
            <span className="text-[12.5px] font-semibold text-text-primary">
              Where the tokens go
            </span>
            <div className="flex flex-col items-center gap-4 @[420px]:flex-row @[420px]:gap-6">
              <div className="relative h-[112px] w-[112px] shrink-0">
                <svg width="112" height="112" viewBox="0 0 150 150" aria-hidden="true">
                  {tokenMixSegments.map((seg) => (
                    <circle
                      key={seg.label}
                      cx="75"
                      cy="75"
                      r={ORG_RADIUS}
                      fill="none"
                      stroke={seg.color}
                      strokeWidth="16"
                      strokeDasharray={`${seg.dash} ${ORG_CIRCUMFERENCE}`}
                      strokeDashoffset={-seg.offset}
                      transform="rotate(-90 75 75)"
                    />
                  ))}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-[1px]">
                  <span className="text-[16px] font-semibold leading-[1.1] text-text-primary tabular-nums">
                    {formatCompactTokens(totalTokensBurned)}
                  </span>
                  <span className="text-[10.5px] text-text-muted">tokens</span>
                </div>
              </div>

              <div className="flex w-full min-w-0 flex-1 flex-col gap-[9px]">
                {tokenMixSegments.map((seg) => (
                  <div key={seg.label} className="flex items-center gap-[10px]">
                    <span
                      className="h-[9px] w-[9px] shrink-0 rounded-[3px]"
                      style={{ backgroundColor: seg.color }}
                    />
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="text-[12.5px] font-semibold text-text-primary">
                        {seg.label}
                      </span>
                      <span className="truncate text-[11px] text-text-muted">
                        {seg.hint}
                      </span>
                    </span>
                    <span className="flex shrink-0 flex-col items-end">
                      <span className="text-[12.5px] font-semibold text-text-primary tabular-nums">
                        {formatCompactTokens(seg.tokens)}
                      </span>
                      <span className="text-[11px] text-text-muted tabular-nums">
                        {seg.share}%
                      </span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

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
              {singleAgent
                ? 'No external tools enabled on this agent.'
                : 'No external tools enabled on any agent.'}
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
                  {!singleAgent && (
                    <span className="text-[11.5px] font-medium text-text-muted">
                      {issue.agentName}
                    </span>
                  )}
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
