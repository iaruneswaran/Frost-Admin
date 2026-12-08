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

  return (
    <section className="agent-analytics-root">
      {/* Page Header */}
      <div className="page-header">
        <div className="agent-analytics-title-group">
          <button
            type="button"
            className="back-chevron-btn"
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

          <div className="agent-analytics-heading-copy">
            <div className="agent-analytics-heading-row">
              <h1 className="page-title">{agent.name}</h1>
              <span
                className={`agent-status-pill ${agentStatus === 'published' ? 'published' : 'draft'}`}
              >
                {agentStatus === 'published' ? 'Published' : 'Draft'}
              </span>
            </div>
            <span className="agent-analytics-meta-line">
              {agent.category ?? 'General Copilot'} · {modelName} ·{' '}
              {agent.visibility ?? 'team'} visibility
            </span>
          </div>
        </div>

        <div className="page-header-actions">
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
            className="btn btn-secondary"
            onClick={onConfigure}
          >
            <Settings2 size={14} strokeWidth={1.85} />
            Configure
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="agent-kpi-grid">
        <div className="surface-card agent-kpi-card">
          <div className="agent-kpi-top">
            <span className="meta-label">Total Runs</span>
            <span className="agent-kpi-icon blue">
              <Activity size={14} strokeWidth={1.9} />
            </span>
          </div>
          <div className="agent-kpi-value">{totalRuns.toLocaleString()}</div>
          <div className="agent-kpi-sub">
            <span className="agent-kpi-delta positive">+12.4%</span> vs prior
            period
          </div>
        </div>

        <div className="surface-card agent-kpi-card">
          <div className="agent-kpi-top">
            <span className="meta-label">Success Rate</span>
            <span className="agent-kpi-icon green">
              <CheckCircle2 size={14} strokeWidth={1.9} />
            </span>
          </div>
          <div className="agent-kpi-value">{successRate}%</div>
          <div className="agent-kpi-sub">
            {totalIssues} issue{totalIssues === 1 ? '' : 's'} flagged in{' '}
            {range}
          </div>
        </div>

        <div className="surface-card agent-kpi-card">
          <div className="agent-kpi-top">
            <span className="meta-label">Avg. Latency</span>
            <span className="agent-kpi-icon navy">
              <Clock size={14} strokeWidth={1.9} />
            </span>
          </div>
          <div className="agent-kpi-value">
            {(avgLatencyMs / 1000).toFixed(2)}s
          </div>
          <div className="agent-kpi-sub">
            P95: {(p95LatencyMs / 1000).toFixed(2)}s · Streaming{' '}
            {agent.modelConfig?.streaming === false ? 'Off' : 'On'}
          </div>
        </div>

        <div className="surface-card agent-kpi-card">
          <div className="agent-kpi-top">
            <span className="meta-label">Tokens Burned</span>
            <span className="agent-kpi-icon amber">
              <Flame size={14} strokeWidth={1.9} />
            </span>
          </div>
          <div className="agent-kpi-value">
            {totalTokensBurned.toLocaleString()}
          </div>
          <div className="agent-kpi-sub">
            Est. cost <strong>${estimatedSpend}</strong> ({modelName})
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="agent-analytics-charts-grid">
        {/* Main Telemetry Bar Chart */}
        <div className="surface-card agent-analytics-panel">
          <div className="agent-analytics-panel-header">
            <div>
              <h2 className="agent-analytics-panel-title">
                Usage &amp; Tokens Burned
              </h2>
              <p className="agent-analytics-panel-subtitle">
                {activeHoverPoint.fullDate}:{' '}
                <strong>
                  {metricTab === 'tokens'
                    ? `${activeHoverPoint.tokens.toLocaleString()} tokens`
                    : metricTab === 'runs'
                      ? `${activeHoverPoint.runs.toLocaleString()} runs`
                      : `${activeHoverPoint.latencyMs} ms avg`}
                </strong>
              </p>
            </div>

            <div className="segmented-tabs" role="tablist">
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
                  className={`segmented-tab ${metricTab === tab.id ? 'active' : ''}`}
                  onClick={() => setMetricTab(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div
            className="agent-analytics-bar-plot"
            onMouseLeave={() => setHoveredBarIdx(null)}
          >
            <div className="agent-analytics-y-axis" aria-hidden="true">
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

            <div className="agent-analytics-bars-wrap">
              <div className="agent-analytics-gridlines" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>

              <div
                className="agent-analytics-bars"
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
                      className="agent-analytics-bar-col"
                      onMouseEnter={() => setHoveredBarIdx(idx)}
                      title={`${point.fullDate}: ${val.toLocaleString()}`}
                    >
                      <div className="agent-analytics-bar-track">
                        <div
                          className={`agent-analytics-bar ${isHighlighted ? 'active' : ''}`}
                          style={{ height: `${pct}%` }}
                        />
                      </div>
                      <span
                        className={`agent-analytics-x-label ${isHighlighted ? 'active' : ''}`}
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
        <div className="surface-card agent-analytics-panel">
          <div className="agent-analytics-panel-header">
            <div>
              <h2 className="agent-analytics-panel-title">
                Reliability &amp; Token Mix
              </h2>
            </div>
          </div>

          <div className="agent-donut-row">
            <div className="agent-donut-wrap">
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
              <div className="agent-donut-center">
                <span className="agent-donut-pct">{successRate}%</span>
                <span className="agent-donut-cap">Healthy</span>
              </div>
            </div>

            <div className="agent-reliability-legend">
              <div className="agent-legend-item">
                <span className="agent-legend-dot blue" />
                <span className="agent-legend-label">Succeeded</span>
                <span className="agent-legend-pct">{succeededPct}%</span>
                <span className="agent-legend-val">
                  {succeededCount.toLocaleString()}
                </span>
              </div>
              <div className="agent-legend-item">
                <span className="agent-legend-dot amber" />
                <span className="agent-legend-label">Retries / Warnings</span>
                <span className="agent-legend-pct">{retryPct}%</span>
                <span className="agent-legend-val">
                  {retryCount.toLocaleString()}
                </span>
              </div>
              <div className="agent-legend-item">
                <span className="agent-legend-dot red" />
                <span className="agent-legend-label">Failed Calls</span>
                <span className="agent-legend-pct">{failedPct}%</span>
                <span className="agent-legend-val">
                  {failedCount.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          <div className="agent-token-mix-block">
            <div className="agent-token-mix-header">
              <span className="agent-token-mix-heading">
                Token Burn Breakdown
              </span>
              <span className="agent-token-mix-total">
                {totalTokensBurned.toLocaleString()} total
              </span>
            </div>

            <div className="agent-token-mix-bar" aria-hidden="true">
              <span
                className="seg-input"
                style={{ width: `${inputShare}%` }}
                title={`Prompt: ${promptTokens.toLocaleString()} tokens (${inputShare}%)`}
              />
              <span
                className="seg-context"
                style={{ width: `${contextShare}%` }}
                title={`Knowledge: ${contextTokens.toLocaleString()} tokens (${contextShare}%)`}
              />
              <span
                className="seg-output"
                style={{ width: `${outputShare}%` }}
                title={`Output: ${outputTokens.toLocaleString()} tokens (${outputShare}%)`}
              />
            </div>

            <div className="agent-token-mix-cards">
              <div className="agent-token-mix-card">
                <div className="agent-token-mix-card-top">
                  <span className="agent-token-swatch input" />
                  <span className="meta-label">Prompt</span>
                </div>
                <div className="agent-token-mix-card-val">
                  {promptTokens.toLocaleString()}
                </div>
                <div className="agent-token-mix-card-pct">{inputShare}%</div>
              </div>

              <div className="agent-token-mix-card">
                <div className="agent-token-mix-card-top">
                  <span className="agent-token-swatch context" />
                  <span className="meta-label">Knowledge</span>
                </div>
                <div className="agent-token-mix-card-val">
                  {contextTokens.toLocaleString()}
                </div>
                <div className="agent-token-mix-card-pct">{contextShare}%</div>
              </div>

              <div className="agent-token-mix-card">
                <div className="agent-token-mix-card-top">
                  <span className="agent-token-swatch output" />
                  <span className="meta-label">Output</span>
                </div>
                <div className="agent-token-mix-card-val">
                  {outputTokens.toLocaleString()}
                </div>
                <div className="agent-token-mix-card-pct">{outputShare}%</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tools & Organization Usage */}
      <div className="agent-analytics-two-col">
        <div className="surface-card agent-analytics-panel">
          <div className="agent-analytics-panel-header">
            <div>
              <h2 className="agent-analytics-panel-title">
                Tool Performance
              </h2>
            </div>
          </div>

          {enabledTools.length === 0 ? (
            <div className="agent-analytics-empty-inline">
              No external tools enabled on this agent.
            </div>
          ) : (
            <div className="agent-analytics-list">
              {enabledTools.map((tool, i) => {
                const calls = Math.round(
                  totalRuns * (0.42 - i * 0.11 > 0.12 ? 0.42 - i * 0.11 : 0.18),
                );
                const toolLatency = 290 + ((seed + i * 73) % 310);
                const toolOkRate = (98.2 + ((seed + i) % 14) * 0.1).toFixed(1);
                return (
                  <div key={tool.id} className="agent-analytics-list-row">
                    <div className="agent-analytics-row-left">
                      <span className="agent-analytics-row-icon">
                        <Wrench size={14} strokeWidth={1.8} />
                      </span>
                      <div>
                        <div className="agent-analytics-row-title">
                          {tool.name}
                        </div>
                        <div className="agent-analytics-row-sub">
                          {tool.scope ?? 'Default scope'} · {toolLatency}ms avg
                        </div>
                      </div>
                    </div>
                    <div className="agent-analytics-row-right">
                      <span className="agent-analytics-row-stat">
                        {calls.toLocaleString()} calls
                      </span>
                      <span className="agent-analytics-row-sub">
                        {toolOkRate}% ok
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="surface-card agent-analytics-panel">
          <div className="agent-analytics-panel-header">
            <div>
              <h2 className="agent-analytics-panel-title">
                Top Consuming Organizations
              </h2>
            </div>
          </div>

          <div className="agent-analytics-list">
            {topOrgs.map((org) => (
              <div key={org.name} className="agent-analytics-list-row">
                <div>
                  <div className="agent-analytics-row-title">{org.name}</div>
                  <div className="agent-analytics-row-sub">
                    {org.plan} plan · {org.runs.toLocaleString()} runs
                  </div>
                </div>
                <div className="agent-analytics-row-right">
                  <span className="agent-analytics-row-stat">
                    {org.tokens.toLocaleString()} tokens
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Issues & Alerts Table */}
      <div className="surface-card agent-analytics-panel">
        <div className="agent-analytics-panel-header">
          <div>
            <h2 className="agent-analytics-panel-title">
              Issues &amp; Guardrail Events
            </h2>
          </div>

          <div className="segmented-tabs" role="tablist">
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
                className={`segmented-tab ${issueFilter === tab.id ? 'active' : ''}`}
                onClick={() => setIssueFilter(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="agent-issues-list">
          {filteredIssues.map((issue) => (
            <div key={issue.id} className="agent-issue-row">
              <div className="agent-issue-main">
                <span
                  className={`agent-issue-icon ${issue.severity}`}
                  aria-hidden="true"
                >
                  <AlertTriangle size={16} strokeWidth={1.9} />
                </span>
                <div className="agent-issue-copy">
                  <span className="agent-issue-title">{issue.title}</span>
                  <p className="agent-issue-detail">{issue.detail}</p>
                </div>
              </div>

              <div className="agent-issue-meta">
                <div className="meta-item">
                  <span className="meta-label">Organization</span>
                  <span className="meta-value">{issue.organization}</span>
                </div>
                <div className="meta-item">
                  <span className="meta-label">Tokens burned</span>
                  <span className="meta-value">
                    {issue.tokensBurned.toLocaleString()}
                  </span>
                </div>
                <div className="meta-item">
                  <span className="meta-label">Status</span>
                  <span
                    className={`agent-issue-status-tag ${
                      issue.statusLabel === 'Resolved' ||
                      issue.statusLabel === 'Auto-retried'
                        ? 'ok'
                        : 'pending'
                    }`}
                  >
                    {issue.statusLabel}
                  </span>
                </div>
                <div className="meta-item">
                  <span className="meta-label">Occurred</span>
                  <span className="meta-value">{issue.occurredAt}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
