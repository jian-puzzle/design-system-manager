import React, { useId } from 'react'

export type MetricCardSize = 'sm' | 'default'
export type MetricCardVisualState =
  | 'default'
  | 'hideValue'
  | 'loading'
  | 'empty'
  | 'partialGating'
  | 'fullGating'
export type MetricTrendDirection = 'up' | 'down'
export type MetricTrendSentiment = 'positive' | 'negative'
export type MetricChartType = 'line' | 'bar' | 'barNegatives' | 'stacked' | 'multiLine' | 'step'
export type MetricHeaderAction = 'chevron' | 'kebab' | 'none'

export interface MetricCardProps {
  title: string
  value: string
  size?: MetricCardSize
  state?: MetricCardVisualState
  hasTrend?: boolean
  trendDirection?: MetricTrendDirection
  trendSentiment?: MetricTrendSentiment
  trendValue?: string
  isEstimated?: boolean
  estimatedLabel?: string
  chartType?: MetricChartType
  /** Primary series (line / bar / …). */
  chart?: number[]
  /** Second series for stacked / multi-line. */
  chartSecondary?: number[]
  headerAction?: MetricHeaderAction
  /** Chevron points up when expanded. */
  expanded?: boolean
}

function ChevronDownIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function ChevronUpIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path d="M4 10l4-4 4 4" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function KebabIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <circle cx="8" cy="4" r="1.25" fill="currentColor" />
      <circle cx="8" cy="8" r="1.25" fill="currentColor" />
      <circle cx="8" cy="12" r="1.25" fill="currentColor" />
    </svg>
  )
}

function InfoIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden className="metric-estimated-icon">
      <circle cx="6" cy="6" r="5" stroke="currentColor" strokeWidth="1" />
      <path d="M6 5v3.5M6 3.75v.01" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
    </svg>
  )
}

function trendArrow(dir: MetricTrendDirection): string {
  return dir === 'up' ? '▲' : '▼'
}

function trendModifier(direction: MetricTrendDirection, sentiment: MetricTrendSentiment): string {
  return `metric-trend--${direction}-${sentiment}`
}

function SparklineTrend({
  values,
  direction,
  sentiment,
}: {
  values: number[]
  direction: MetricTrendDirection
  sentiment: MetricTrendSentiment
}) {
  if (values.length < 2) return null
  const min = Math.min(...values)
  const max = Math.max(...values)
  const range = max - min || 1
  const pts = values.map((v, i) => {
    const x = (i / (values.length - 1)) * 100
    const y = 100 - ((v - min) / range) * 100
    return `${x},${y}`
  })
  const last = pts[pts.length - 1]
  const [lx, ly] = last.split(',').map(Number)
  const stroke = sentiment === 'positive' ? 'var(--text-positive)' : 'var(--text-error)'
  return (
    <svg className={`metric-inline-sparkline ${trendModifier(direction, sentiment)}`} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
      <polyline fill="none" stroke={stroke} strokeWidth="1.5" vectorEffect="non-scaling-stroke" points={pts.join(' ')} />
      <circle cx={lx} cy={ly} r="3" fill={stroke} vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

function ChartLine({ values }: { values: number[] }) {
  const gradId = useId().replace(/:/g, '')
  if (values.length < 2) return null
  const min = Math.min(...values)
  const max = Math.max(...values)
  const range = max - min || 1
  const pts = values.map((v, i) => {
    const x = (i / (values.length - 1)) * 100
    const y = 100 - ((v - min) / range) * 100
    return `${x},${y}`
  })
  const linePts = pts.join(' ')
  const baseY = 100
  const areaPts = `0,${baseY} ${linePts} 100,${baseY}`
  const lastY = 100 - ((values[values.length - 1]! - min) / range) * 100
  return (
    <svg className="metric-chart-svg" viewBox="0 0 100 100" preserveAspectRatio="none">
      <defs>
        <linearGradient id={`metricLineGrad-${gradId}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--accent-special-base)" stopOpacity="0.35" />
          <stop offset="100%" stopColor="var(--accent-special-base)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={areaPts} fill={`url(#metricLineGrad-${gradId})`} />
      <polyline
        fill="none"
        stroke="var(--accent-special-base)"
        strokeWidth="1.5"
        vectorEffect="non-scaling-stroke"
        points={linePts}
      />
      <circle cx={100} cy={lastY} r={2} fill="var(--icon-highlight)" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

function ChartBars({
  values,
  negatives,
  estimatedLast,
}: {
  values: number[]
  negatives?: boolean
  estimatedLast?: boolean
}) {
  const hatchId = useId().replace(/:/g, '')
  const n = values.length
  if (n < 1) return null
  const min = negatives ? Math.min(0, ...values) : Math.min(...values)
  const max = negatives ? Math.max(0, ...values) : Math.max(...values)
  const range = max - min || 1
  const zeroY = 100 - ((0 - min) / range) * 100

  return (
    <svg className="metric-chart-svg metric-chart-svg--bars" viewBox="0 0 100 100" preserveAspectRatio="none">
      <defs>
        <pattern id={`metricEstHatch-${hatchId}`} patternUnits="userSpaceOnUse" width="6" height="6" patternTransform="rotate(45)">
          <rect width="6" height="6" fill="var(--accent-special-base)" />
          <line x1="0" y1="0" x2="0" y2="6" stroke="var(--surface-lifted)" strokeWidth="2" opacity="0.35" />
        </pattern>
      </defs>
      {negatives ? (
        <line x1="0" x2="100" y1={zeroY} y2={zeroY} className="metric-chart-zero-axis" vectorEffect="non-scaling-stroke" />
      ) : null}
      {values.map((v, i) => {
        const x = (i + 0.5) / n
        const w = 0.7 / n
        const x0 = (x - w / 2) * 100
        const bw = w * 100
        const topY = 100 - ((v - min) / range) * 100
        let y: number
        let h: number
        if (negatives) {
          h = Math.abs(topY - zeroY)
          y = Math.min(topY, zeroY)
        } else {
          y = topY
          h = Math.max(100 - topY, 0.5)
        }
        const est = estimatedLast && i === n - 1
        return (
          <g key={i}>
            <rect
              x={x0}
              y={y}
              width={bw}
              height={Math.max(h, 0.5)}
              rx={1}
              className="metric-bar-fill"
              fill="var(--accent-special-base)"
            />
            {est ? (
              <rect
                x={x0}
                y={y}
                width={bw}
                height={Math.max(h, 0.5)}
                rx={1}
                fill={`url(#metricEstHatch-${hatchId})`}
                opacity={0.95}
              />
            ) : null}
          </g>
        )
      })}
    </svg>
  )
}

function ChartStacked({ a, b }: { a: number[]; b: number[] }) {
  const n = Math.min(a.length, b.length)
  if (n < 1) return null
  const totals = a.slice(0, n).map((x, i) => x + (b[i] ?? 0))
  const max = Math.max(...totals, 1)

  return (
    <svg className="metric-chart-svg metric-chart-svg--bars" viewBox="0 0 100 100" preserveAspectRatio="none">
      {a.slice(0, n).map((_, i) => {
        const x = (i + 0.5) / n
        const w = 0.72 / n
        const x0 = (x - w / 2) * 100
        const bw = w * 100
        const tot = totals[i] ?? 1
        const totalH = (tot / max) * 100
        const share1 = tot > 0 ? a[i]! / tot : 0
        const share2 = tot > 0 ? (b[i] ?? 0) / tot : 0
        const h1 = totalH * share1
        const h2 = totalH * share2
        const y2 = 100 - h2
        const y1 = y2 - h1
        return (
          <g key={i}>
            <rect x={x0} y={y1} width={bw} height={h1} rx={1} fill="var(--accent-special-base)" />
            <rect x={x0} y={y2} width={bw} height={h2} rx={1} fill="var(--accent-info-base)" />
          </g>
        )
      })}
    </svg>
  )
}

function ChartMultiLine({ a, b }: { a: number[]; b: number[] }) {
  const n = Math.min(a.length, b.length)
  if (n < 2) return null
  const all = [...a.slice(0, n), ...b.slice(0, n)]
  const min = Math.min(...all)
  const max = Math.max(...all)
  const range = max - min || 1
  const line = (arr: number[]) =>
    arr
      .slice(0, n)
      .map((v, i) => {
        const x = (i / (n - 1)) * 100
        const y = 100 - ((v - min) / range) * 100
        return `${x},${y}`
      })
      .join(' ')
  return (
    <svg className="metric-chart-svg" viewBox="0 0 100 100" preserveAspectRatio="none">
      <polyline fill="none" stroke="var(--accent-special-base)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" points={line(a)} />
      <polyline fill="none" stroke="var(--accent-info-base)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" points={line(b)} />
    </svg>
  )
}

function ChartStep({ values }: { values: number[] }) {
  if (values.length < 2) return null
  const min = Math.min(...values)
  const max = Math.max(...values)
  const range = max - min || 1
  let d = ''
  for (let i = 0; i < values.length; i++) {
    const x = (i / (values.length - 1)) * 100
    const y = 100 - ((values[i]! - min) / range) * 100
    if (i === 0) d += `M ${x} ${y}`
    else {
      const px = ((i - 1) / (values.length - 1)) * 100
      d += ` L ${x} ${100 - ((values[i - 1]! - min) / range) * 100} L ${x} ${y}`
    }
  }
  const lx = 100
  const ly = 100 - ((values[values.length - 1]! - min) / range) * 100
  return (
    <svg className="metric-chart-svg" viewBox="0 0 100 100" preserveAspectRatio="none">
      <path d={d} fill="none" stroke="var(--accent-special-base)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      <circle cx={lx} cy={ly} r="3" fill="var(--icon-highlight)" stroke="var(--accent-special-base)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

export function MetricCard({
  title,
  value,
  size = 'default',
  state = 'default',
  hasTrend = false,
  trendDirection = 'up',
  trendSentiment = 'positive',
  trendValue = '',
  isEstimated = false,
  estimatedLabel = 'Estimated',
  chartType = 'line',
  chart = [],
  chartSecondary,
  headerAction = 'chevron',
  expanded = false,
}: MetricCardProps) {
  const titleId = useId().replace(/:/g, '')
  const hideValueBlur = state === 'hideValue' || state === 'fullGating'
  const showChart =
    size === 'default' &&
    chart.length > 0 &&
    state !== 'loading' &&
    state !== 'empty'

  const smSpark = size === 'sm' && chart.length >= 2 && hasTrend

  const trendSr =
    hasTrend && trendValue
      ? `Trend: ${trendDirection === 'up' ? 'Up' : 'Down'} ${trendValue.replace(/^▲|▼\s*/u, '').trim()}, ${trendSentiment} sentiment`
      : undefined

  const headerTrailing =
    headerAction === 'chevron' ? (
      <span className="metric-card-header-icon">{expanded ? <ChevronUpIcon /> : <ChevronDownIcon />}</span>
    ) : headerAction === 'kebab' ? (
      <span className="metric-card-header-icon">
        <KebabIcon />
      </span>
    ) : null

  function renderMainChart() {
    const secondary = chartSecondary ?? []
    switch (chartType) {
      case 'bar':
        return <ChartBars values={chart} estimatedLast={isEstimated} />
      case 'barNegatives':
        return <ChartBars values={chart} negatives estimatedLast={isEstimated} />
      case 'stacked':
        return secondary.length ? <ChartStacked a={chart} b={secondary} /> : <ChartBars values={chart} />
      case 'multiLine':
        return secondary.length >= 2 ? <ChartMultiLine a={chart} b={secondary} /> : <ChartLine values={chart} />
      case 'step':
        return <ChartStep values={chart} />
      default:
        return <ChartLine values={chart} />
    }
  }

  return (
    <article
      className={`metric-card metric-card--size-${size} metric-card--state-${state}`}
      aria-labelledby={titleId}
      aria-busy={state === 'loading'}
      style={
        hideValueBlur
          ? ({ ['--metric-value-blur' as string]: '8px' } as React.CSSProperties)
          : ({ ['--metric-value-blur' as string]: '0px' } as React.CSSProperties)
      }
    >
      <div className="metric-card-header">
        <div className="metric-card-title-row">
          <h3 id={titleId} className="metric-card-title">
            {title}
          </h3>
          {headerTrailing}
        </div>
        <div className="metric-card-value-row">
          {state === 'loading' ? (
            <span className="metric-value metric-value--skeleton" aria-hidden />
          ) : (
            <span className="metric-value" aria-label={hideValueBlur ? value : undefined}>
              {value}
            </span>
          )}
          {hasTrend && trendDirection && trendSentiment && trendValue ? (
            <>
              <span className={`metric-trend ${trendModifier(trendDirection, trendSentiment)}`} aria-hidden>
                <span className="metric-trend-arrow">{trendArrow(trendDirection)}</span>
                <span>{trendValue}</span>
              </span>
              {trendSr ? <span className="sr-only">{trendSr}</span> : null}
            </>
          ) : null}
          {isEstimated ? (
            <span className="metric-estimated">
              <InfoIcon />
              <span>{estimatedLabel}</span>
            </span>
          ) : null}
          {smSpark && trendDirection && trendSentiment ? (
            <SparklineTrend values={chart} direction={trendDirection} sentiment={trendSentiment} />
          ) : null}
        </div>
      </div>

      {size === 'default' ? (
        <div className="metric-chart-shell" aria-busy={state === 'loading'}>
          {showChart ? <div className="metric-chart-area">{renderMainChart()}</div> : null}
          {state === 'loading' ? (
            <div className="metric-state-loading">
              <span className="metric-loading-pill">Syncing latest data</span>
            </div>
          ) : null}
          {state === 'empty' ? (
            <div className="metric-state-empty">
              <p>
                No data available.{' '}
                <a href="#connect" className="metric-empty-link">
                  Connect accounts
                </a>
              </p>
            </div>
          ) : null}
          {(state === 'partialGating' || state === 'fullGating') && (
            <div className="metric-gating-overlay">
              <button type="button" className="btn btn-secondary btn-sm metric-upgrade-btn">
                Upgrade to view
              </button>
            </div>
          )}
        </div>
      ) : null}
    </article>
  )
}
