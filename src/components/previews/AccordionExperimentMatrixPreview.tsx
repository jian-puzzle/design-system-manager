import { useMemo, useState } from 'react'
import { buildAccordionExperimentPreviewOverrideCss } from '../../lib/previewMdOverrides'
import type { ItemDetail } from '../../lib/types'
import { TOKEN_CRITERIA_ALL } from '../../lib/buttonExperimentTokenRelevance'
import type {
  AccordionExperimentLeadingIconFilter,
  AccordionExperimentStateFilter,
  AccordionExperimentStyleFilter,
  AccordionExperimentTokenCriteria,
} from '../../lib/accordionExperimentTokenRelevance'
import { ButtonTokenPropertiesTable } from './ButtonTokenPropertiesTable'
import { PreviewFilterSelect, PreviewFiltersBar } from './PreviewFilterSelect'
import { PreviewThemeToggle } from './PreviewThemeToggle'
import { AccordionExperimentPreviewStage } from './AccordionExperimentPreviewCore'
import '../../styles/button-matrix-preview.css'
import '../../styles/accordion-matrix-preview.css'
import '../../styles/accordion-experiment-matrix-preview.css'

const ALL = TOKEN_CRITERIA_ALL

export function AccordionExperimentMatrixPreview({
  detail,
  onSaved,
}: {
  detail: ItemDetail
  onSaved?: () => void | Promise<void>
}) {
  const [theme, setTheme] = useState<'light' | 'dark'>('dark')
  const [styleFilter, setStyleFilter] = useState<AccordionExperimentStyleFilter>(ALL)
  const [leadingIconFilter, setLeadingIconFilter] = useState<AccordionExperimentLeadingIconFilter>(ALL)
  const [stateFilter, setStateFilter] = useState<AccordionExperimentStateFilter>(ALL)

  const resetFilters = () => {
    setTheme('dark')
    setStyleFilter(ALL)
    setLeadingIconFilter(ALL)
    setStateFilter(ALL)
  }

  const mdPreviewCss = useMemo(
    () => buildAccordionExperimentPreviewOverrideCss(detail.md ?? ''),
    [detail.md, detail.mtime],
  )

  const tokenTableCriteria = useMemo((): AccordionExperimentTokenCriteria => {
    return { styleFilter, leadingIconFilter, stateFilter }
  }, [styleFilter, leadingIconFilter, stateFilter])

  const styleOptions = useMemo(
    () => [
      { value: ALL, label: 'All styles' },
      { value: 'filled', label: 'Filled' },
      { value: 'outlined', label: 'Outlined' },
    ],
    [],
  )

  const boolSelectOptions = useMemo(
    () => [
      { value: ALL, label: 'All' },
      { value: 'true', label: 'On' },
      { value: 'false', label: 'Off' },
    ],
    [],
  )

  const stateOptions = useMemo(
    () => [
      { value: ALL, label: 'All states' },
      { value: 'open', label: 'Open' },
      { value: 'closed', label: 'Closed' },
    ],
    [],
  )

  return (
    <div className="accordion-matrix-preview accordion-experiment-matrix-preview">
      {mdPreviewCss ? (
        <style
          data-dsm-md-preview="AccordionExperiment"
          dangerouslySetInnerHTML={{ __html: mdPreviewCss }}
        />
      ) : null}

      <PreviewFiltersBar onReset={resetFilters}>
        <PreviewThemeToggle theme={theme} onChange={setTheme} />

        <PreviewFilterSelect
          id="acc-exp-style"
          label="Style"
          value={styleFilter}
          onChange={(v) => setStyleFilter(v as AccordionExperimentStyleFilter)}
          options={styleOptions}
        />

        <PreviewFilterSelect
          id="acc-exp-leading"
          label="Leading icon"
          value={leadingIconFilter}
          onChange={(v) => setLeadingIconFilter(v as AccordionExperimentLeadingIconFilter)}
          options={boolSelectOptions}
        />

        <PreviewFilterSelect
          id="acc-exp-state"
          label="State"
          value={stateFilter}
          onChange={(v) => setStateFilter(v as AccordionExperimentStateFilter)}
          options={stateOptions}
        />
      </PreviewFiltersBar>

      <section className="btn-preview-stage" data-theme={theme} aria-label={`Accordion experiment preview (${theme})`}>
        <div className="accordion-preview-column-title">Filtered preview</div>
        <AccordionExperimentPreviewStage criteria={tokenTableCriteria} limit />
      </section>

      <div className="subsection" style={{ marginTop: 'var(--space-3xl)' }}>
        <ButtonTokenPropertiesTable
          detail={detail}
          onSaved={onSaved ?? (() => {})}
          previewTokenCriteria={tokenTableCriteria}
          previewSurfaceTheme={theme}
          experimentPreview={{ kind: 'accordion', criteria: tokenTableCriteria }}
        />
      </div>
    </div>
  )
}
