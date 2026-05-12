import { useMemo, useState } from 'react'
import { buildMetricCardPreviewOverrideCss } from '../../lib/previewMdOverrides'
import type { ItemDetail } from '../../lib/types'
import type {
  MetricCardVisualState,
  MetricChartType,
  MetricCardSize,
} from '@ds/MetricCard/MetricCard'
import { MetricCard } from '@ds/MetricCard/MetricCard'
import { ButtonTokenPropertiesTable } from './ButtonTokenPropertiesTable'
import { PreviewFilterSelect, PreviewFiltersBar } from './PreviewFilterSelect'
import { PreviewThemeToggle } from './PreviewThemeToggle'
import '../../styles/button-matrix-preview.css'

const LINE = [3, 4, 3, 5, 6, 5, 7, 6, 8, 9, 8, 10]
const BAR = [3, 5, 4, 6, 5, 7, 6, 8]
const BAR_NEG = [2, -1, 3, -2, 4, 1]
const B_SECOND = [1, 2, 1, 2, 2, 3, 2, 3]

const CHART_TYPES: { type: MetricChartType; label: string }[] = [
  { type: 'line', label: 'Line' },
  { type: 'bar', label: 'Bar' },
  { type: 'barNegatives', label: 'Bar −' },
  { type: 'stacked', label: 'Stacked' },
  { type: 'multiLine', label: 'Multi-line' },
  { type: 'step', label: 'Step' },
]

function chartPayload(chartType: MetricChartType): { chart: number[]; chartSecondary?: number[] } {
  switch (chartType) {
    case 'bar':
      return { chart: BAR }
    case 'barNegatives':
      return { chart: BAR_NEG }
    case 'stacked':
    case 'multiLine':
      return { chart: BAR.slice(0, 8), chartSecondary: B_SECOND.slice(0, 8) }
    case 'step':
      return { chart: [12, 11, 10, 9, 8, 7, 6] }
    default:
      return { chart: LINE }
  }
}

const METRIC_STATE_OPTIONS: { value: MetricCardVisualState; label: string }[] = [
  { value: 'default', label: 'Default' },
  { value: 'hideValue', label: 'Hide value' },
  { value: 'loading', label: 'Loading' },
  { value: 'empty', label: 'Empty' },
  { value: 'partialGating', label: 'Partial gate' },
  { value: 'fullGating', label: 'Full gate' },
]

export function MetricCardMatrixPreview({
  detail,
  onSaved,
}: {
  detail: ItemDetail
  onSaved?: () => void | Promise<void>
}) {
  const [theme, setTheme] = useState<'light' | 'dark'>('dark')
  const [size, setSize] = useState<MetricCardSize>('default')
  const [state, setState] = useState<MetricCardVisualState>('default')

  const resetFilters = () => {
    setTheme('dark')
    setSize('default')
    setState('default')
  }

  const mdPreviewCss = useMemo(
    () => buildMetricCardPreviewOverrideCss(detail.md ?? ''),
    [detail.md, detail.mtime],
  )

  return (
    <div className="btn-matrix-preview metric-card-matrix-preview">
      {mdPreviewCss ? (
        <style data-dsm-md-preview="MetricCard" dangerouslySetInnerHTML={{ __html: mdPreviewCss }} />
      ) : null}

      <PreviewFiltersBar onReset={resetFilters}>
        <PreviewThemeToggle theme={theme} onChange={setTheme} />
        <PreviewFilterSelect
          id="metric-card-size"
          label="Size"
          value={size}
          onChange={setSize}
          options={[
            { value: 'default', label: 'Default' },
            { value: 'sm', label: 'Small' },
          ]}
        />
        <PreviewFilterSelect
          id="metric-card-state"
          label="State"
          value={state}
          onChange={setState}
          options={METRIC_STATE_OPTIONS}
        />
      </PreviewFiltersBar>

      <section className="btn-preview-stage" data-theme={theme} aria-label={`Metric card preview (${theme})`}>
        <div className="metric-card-chart-showcase">
          <div className="prop-control-label metric-card-chart-showcase-heading">Chart</div>
          <div className="metric-card-chart-grid">
            {CHART_TYPES.map(({ type, label }) => {
              const { chart, chartSecondary } = chartPayload(type)
              const emptyOrLoading = state === 'empty' || state === 'loading'
              return (
                <div key={type} className="metric-card-chart-cell" aria-label={`${label} chart preview`}>
                  <div className="metric-card-chart-chip" aria-hidden>
                    {label}
                  </div>
                  <MetricCard
                    title="Net revenue"
                    value="$182,455"
                    size={size}
                    state={state}
                    chartType={type}
                    chart={emptyOrLoading ? [] : chart}
                    chartSecondary={chartSecondary}
                    hasTrend={!(state === 'empty')}
                    trendDirection="up"
                    trendSentiment="positive"
                    trendValue="12.4%"
                    isEstimated={type === 'bar' && state === 'default'}
                    headerAction="chevron"
                    expanded={false}
                  />
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <div className="subsection" style={{ marginTop: 'var(--space-3xl)' }}>
        <ButtonTokenPropertiesTable detail={detail} onSaved={onSaved ?? (() => {})} />
      </div>
    </div>
  )
}
