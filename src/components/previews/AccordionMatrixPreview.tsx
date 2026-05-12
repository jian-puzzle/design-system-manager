import { useMemo, useState } from 'react'
import { buildAccordionPreviewOverrideCss } from '../../lib/previewMdOverrides'
import type { ItemDetail } from '../../lib/types'
import { Accordion } from '@ds/Accordion/Accordion'
import { ButtonTokenPropertiesTable } from './ButtonTokenPropertiesTable'
import { PreviewFiltersBar } from './PreviewFilterSelect'
import { PreviewThemeToggle } from './PreviewThemeToggle'
import '../../styles/button-matrix-preview.css'
import '../../styles/accordion-matrix-preview.css'

const OUTLINED_ITEMS = [
  {
    id: 'a',
    title: 'What are design tokens?',
    body: 'Named values—color, type, space—that keep UI consistent and easy to retheme.',
  },
  {
    id: 'b',
    title: 'How do themes work?',
    body: 'The app reads CSS variables on :root. Flip data-theme on html to switch light and dark.',
  },
  {
    id: 'c',
    title: 'Where is the source of truth?',
    body: 'The design-system/ folder in this repo. Edit here and previews update live.',
  },
]

export function AccordionMatrixPreview({
  detail,
  onSaved,
}: {
  detail: ItemDetail
  onSaved?: () => void | Promise<void>
}) {
  const [theme, setTheme] = useState<'light' | 'dark'>('dark')

  const resetFilters = () => setTheme('dark')

  const mdPreviewCss = useMemo(
    () => buildAccordionPreviewOverrideCss(detail.md ?? ''),
    [detail.md, detail.mtime],
  )

  return (
    <div className="accordion-matrix-preview">
      {mdPreviewCss ? (
        <style data-dsm-md-preview="Accordion" dangerouslySetInnerHTML={{ __html: mdPreviewCss }} />
      ) : null}

      <PreviewFiltersBar onReset={resetFilters}>
        <PreviewThemeToggle theme={theme} onChange={setTheme} />
      </PreviewFiltersBar>

      <section className="btn-preview-stage" data-theme={theme} aria-label={`Accordion preview (${theme})`}>
        <div className="accordion-preview-columns">
          <div>
            <div className="accordion-preview-column-title">Outlined</div>
            <Accordion items={OUTLINED_ITEMS} filled={false} defaultOpen="a" />
          </div>
          <div>
            <div className="accordion-preview-column-title">Filled</div>
            <Accordion items={OUTLINED_ITEMS} filled defaultOpen="a" />
          </div>
        </div>
      </section>

      <div className="subsection" style={{ marginTop: 'var(--space-3xl)' }}>
        <ButtonTokenPropertiesTable detail={detail} onSaved={onSaved ?? (() => {})} />
      </div>
    </div>
  )
}
