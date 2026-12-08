import { useMemo, useState } from 'react';
import { FilterSelect } from './FilterSelect';

type UsageRange = '7d' | '30d';

interface TokenUsageChartCardProps {
  usedTokens: string;
  userId: string;
  totalLabel?: string;
  totalValue?: string;
  periodLabel?: string;
}

interface DailyUsagePoint {
  label: string;
  fullDate: string;
  tokens: number;
}

const RANGE_OPTIONS = [
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
];

const DAY_WEIGHTS_PRESETS = [
  [0.11, 0.14, 0.09, 0.18, 0.15, 0.13, 0.2],
  [0.08, 0.16, 0.13, 0.12, 0.19, 0.14, 0.18],
  [0.14, 0.1, 0.17, 0.15, 0.11, 0.16, 0.17],
];

const LAST_7_DAYS = [
  { label: 'Dec 2', fullDate: 'Dec 02' },
  { label: 'Dec 3', fullDate: 'Dec 03' },
  { label: 'Dec 4', fullDate: 'Dec 04' },
  { label: 'Dec 5', fullDate: 'Dec 05' },
  { label: 'Dec 6', fullDate: 'Dec 06' },
  { label: 'Dec 7', fullDate: 'Dec 07' },
  { label: 'Today', fullDate: 'Today' },
];

const LAST_30_DAYS = Array.from({ length: 30 }, (_, index) => {
  // Base date Today = Dec 8, 2026 -> index 0 = Nov 9, index 29 = Dec 8 (Today)
  const dayOffset = index - 29;
  const date = new Date(2026, 11, 8 + dayOffset);
  const shortMonth = date.toLocaleString('en-US', { month: 'short' });
  const dayNum = date.getDate();
  const paddedDay = String(dayNum).padStart(2, '0');
  const isToday = index === 29;
  return {
    label: isToday ? 'Today' : `${shortMonth} ${dayNum}`,
    fullDate: isToday ? 'Today' : `${shortMonth} ${paddedDay}`,
  };
});

function parseTokenCount(raw: string): number {
  const digits = raw.replace(/[^0-9]/g, '');
  return digits ? Number.parseInt(digits, 10) : 0;
}

function buildUsageSeries(
  usedTokens: string,
  userId: string,
  range: UsageRange,
): { points: DailyUsagePoint[]; totalUsage: number } {
  const sevenDayTotal = parseTokenCount(usedTokens);
  const days = range === '7d' ? LAST_7_DAYS : LAST_30_DAYS;

  if (sevenDayTotal <= 0) {
    return {
      points: days.map((day) => ({
        ...day,
        tokens: 0,
      })),
      totalUsage: 0,
    };
  }

  const hash = userId
    .split('')
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);

  const totalUsage = Math.round(sevenDayTotal * 3.4);

  if (range === '7d') {
    const weights = DAY_WEIGHTS_PRESETS[hash % DAY_WEIGHTS_PRESETS.length];
    const rawValues = weights.map((w) => Math.floor(sevenDayTotal * w));
    const allocated = rawValues.reduce((sum, val) => sum + val, 0);
    rawValues[rawValues.length - 1] += sevenDayTotal - allocated;

    return {
      points: days.map((day, idx) => ({
        ...day,
        tokens: rawValues[idx],
      })),
      totalUsage,
    };
  }

  const thirtyDayTotal = Math.round(sevenDayTotal * 2.85);
  const weights = days.map((_, idx) => {
    const wave = Math.sin((idx + (hash % 7)) * 0.65) * 0.35 + 1;
    const trend = 0.75 + (idx / days.length) * 0.5;
    return wave * trend;
  });
  const weightSum = weights.reduce((sum, w) => sum + w, 0);
  const rawValues = weights.map((w) =>
    Math.floor((thirtyDayTotal * w) / weightSum),
  );
  const allocated = rawValues.reduce((sum, val) => sum + val, 0);
  rawValues[rawValues.length - 1] += thirtyDayTotal - allocated;

  return {
    points: days.map((day, idx) => ({
      ...day,
      tokens: rawValues[idx],
    })),
    totalUsage,
  };
}

export function TokenUsageChartCard({
  usedTokens,
  userId,
  totalLabel = 'Total Usage',
  totalValue,
  periodLabel = 'Used tokens',
}: TokenUsageChartCardProps) {
  const [range, setRange] = useState<UsageRange>('7d');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const { points, totalUsage } = useMemo(
    () => buildUsageSeries(usedTokens, userId, range),
    [usedTokens, userId, range],
  );

  const resolvedTotalDisplay = totalValue ?? totalUsage.toLocaleString();
  const periodTokens = points.reduce((sum, p) => sum + p.tokens, 0);
  const maxTokens = Math.max(...points.map((p) => p.tokens), 1);
  const hoveredPoint = hoveredIndex !== null ? points[hoveredIndex] : null;

  return (
    <div
      className="token-inline-widget"
      onMouseLeave={() => setHoveredIndex(null)}
    >
      <div className="token-inline-header">
        <div className="token-inline-metrics">
          <div className="meta-item">
            <span className="meta-label">{totalLabel}</span>
            <span className="token-inline-total">{resolvedTotalDisplay}</span>
          </div>

          <div className="token-inline-metrics-divider" aria-hidden="true" />

          <div className="meta-item">
            <span className="meta-label">{periodLabel}</span>
            <span className="token-inline-total">
              {periodTokens.toLocaleString()}
            </span>
          </div>
        </div>

        <FilterSelect
          className="token-range-select"
          ariaLabel="Token usage period"
          value={range}
          options={RANGE_OPTIONS}
          onChange={(nextValue) => {
            setRange(nextValue === '30d' ? '30d' : '7d');
            setHoveredIndex(null);
          }}
        />
      </div>

      <div className="token-inline-status-row">
        {hoveredPoint && (
          <span className="token-inline-hover-readout">
            {hoveredPoint.fullDate} · {hoveredPoint.tokens.toLocaleString()}{' '}
            tokens
          </span>
        )}
      </div>

      <div className="token-inline-chart-box">
        <div
          className={`token-inline-bars ${range === '30d' ? 'range-30d' : ''}`}
          role="img"
          aria-label={`${range === '7d' ? '7-day' : '30-day'} token usage graph totaling ${periodTokens.toLocaleString()} tokens`}
        >
          {points.map((point, index) => {
            const heightPercent =
              point.tokens > 0
                ? Math.max(12, Math.round((point.tokens / maxTokens) * 100))
                : 6;
            const isHighlighted =
              hoveredIndex === index ||
              (hoveredIndex === null && index === points.length - 1);

            return (
              <div
                key={`${range}-${point.fullDate}`}
                className="token-inline-bar-col"
                title={`${point.fullDate}: ${point.tokens.toLocaleString()} tokens`}
                onMouseEnter={() => setHoveredIndex(index)}
              >
                <div className="token-inline-bar-track">
                  <div
                    className={`token-inline-bar ${isHighlighted ? 'active' : ''}`}
                    style={{ height: `${heightPercent}%` }}
                  />
                </div>
                {range === '7d' && (
                  <span
                    className={`token-inline-x-label ${isHighlighted ? 'active' : ''}`}
                  >
                    {point.label}
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {range === '30d' && (
          <div className="token-inline-30d-axis" aria-hidden="true">
            <span>{points[0]?.label}</span>
            <span>{points[10]?.label}</span>
            <span>{points[20]?.label}</span>
            <span className="active">{points[29]?.label}</span>
          </div>
        )}
      </div>
    </div>
  );
}
