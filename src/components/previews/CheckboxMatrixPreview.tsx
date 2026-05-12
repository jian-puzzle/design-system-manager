import { useMemo, useState } from 'react'
import type { ItemDetail } from '../../lib/types'
import { Checkbox } from '@ds/Checkbox/Checkbox'
import { ButtonTokenPropertiesTable } from './ButtonTokenPropertiesTable'
import { PreviewFiltersBar } from './PreviewFilterSelect'
import { PreviewThemeToggle } from './PreviewThemeToggle'
import { buildCheckboxPreviewOverrideCss } from '../../lib/previewMdOverrides'
import '../../styles/button-matrix-preview.css'
import '../../styles/accordion-matrix-preview.css'
import '../../styles/checkbox-matrix-preview.css'

export function CheckboxMatrixPreview({
  detail,
  onSaved,
}: {
  detail: ItemDetail
  onSaved?: () => void | Promise<void>
}) {
  const [theme, setTheme] = useState<'light' | 'dark'>('dark')
  const [agree, setAgree] = useState(false)

  const resetFilters = () => {
    setTheme('dark')
    setAgree(false)
  }

  const mdPreviewCss = useMemo(
    () => buildCheckboxPreviewOverrideCss(detail.md ?? ''),
    [detail.md, detail.mtime],
  )

  return (
    <div className="checkbox-matrix-preview">
      {mdPreviewCss ? (
        <style data-dsm-md-preview="Checkbox" dangerouslySetInnerHTML={{ __html: mdPreviewCss }} />
      ) : null}

      <PreviewFiltersBar onReset={resetFilters}>
        <PreviewThemeToggle theme={theme} onChange={setTheme} />
      </PreviewFiltersBar>

      <section className="btn-preview-stage" data-theme={theme} aria-label={`Checkbox preview (${theme})`}>
        <div className="checkbox-preview-columns">
          <div>
            <div className="accordion-preview-column-title">Static</div>
            <div className="checkbox-preview-stack">
              <Checkbox checked={false} onChange={() => {}} label="Unchecked" />
              <Checkbox checked onChange={() => {}} label="Checked" />
              <Checkbox indeterminate checked={false} onChange={() => {}} label="Indeterminate" />
            </div>
          </div>
          <div>
            <div className="accordion-preview-column-title">Interactive</div>
            <div className="checkbox-preview-stack">
              <Checkbox checked={agree} onChange={setAgree} label="I agree to the terms" />
            </div>
          </div>
          <div>
            <div className="accordion-preview-column-title">Error and disabled</div>
            <div className="checkbox-preview-stack">
              <Checkbox checked={false} onChange={() => {}} label="Error (unchecked)" state="error" />
              <Checkbox checked onChange={() => {}} label="Error (checked)" state="error" />
              <Checkbox checked={false} onChange={() => {}} label="Disabled" disabled />
              <Checkbox checked onChange={() => {}} label="Disabled checked" disabled />
            </div>
          </div>
        </div>
      </section>

      <div className="subsection" style={{ marginTop: 'var(--space-3xl)' }}>
        <ButtonTokenPropertiesTable detail={detail} onSaved={onSaved ?? (() => {})} />
      </div>
    </div>
  )
}
