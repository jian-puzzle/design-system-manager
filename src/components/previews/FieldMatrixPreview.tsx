import { useMemo, useState } from 'react'
import type { ItemDetail } from '../../lib/types'
import { Field } from '@ds/Field/Field'
import type { FieldSize } from '@ds/Field/Field'
import { ButtonTokenPropertiesTable } from './ButtonTokenPropertiesTable'
import { PreviewFilterSelect, PreviewFiltersBar } from './PreviewFilterSelect'
import { PreviewThemeToggle } from './PreviewThemeToggle'
import { buildFieldPreviewOverrideCss } from '../../lib/previewMdOverrides'
import '../../styles/button-matrix-preview.css'
import '../../styles/accordion-matrix-preview.css'
import '../../styles/field-matrix-preview.css'

const FALLBACK_SIZES: FieldSize[] = ['sm', 'md', 'lg']

function sizesFromDetail(detail: ItemDetail): FieldSize[] {
  const raw = detail.variants?.matrix?.size
  if (Array.isArray(raw) && raw.length) {
    const allowed = new Set(['sm', 'md', 'lg'])
    const list = raw.filter((s): s is FieldSize => typeof s === 'string' && allowed.has(s))
    if (list.length) return list
  }
  return FALLBACK_SIZES
}

export function FieldMatrixPreview({
  detail,
  onSaved,
}: {
  detail: ItemDetail
  onSaved?: () => void | Promise<void>
}) {
  const sizeOptions = useMemo(() => sizesFromDetail(detail), [detail])
  const [size, setSize] = useState<FieldSize>('md')
  const [theme, setTheme] = useState<'light' | 'dark'>('dark')

  const resetFilters = () => {
    setSize('md')
    setTheme('dark')
  }

  const mdPreviewCss = useMemo(
    () => buildFieldPreviewOverrideCss(detail.md ?? ''),
    [detail.md, detail.mtime],
  )

  return (
    <div className="btn-matrix-preview field-matrix-preview">
      {mdPreviewCss ? (
        <style data-dsm-md-preview="Field" dangerouslySetInnerHTML={{ __html: mdPreviewCss }} />
      ) : null}

      <PreviewFiltersBar onReset={resetFilters}>
        <PreviewFilterSelect
          id="field-matrix-size"
          label="Size"
          value={size}
          onChange={setSize}
          options={sizeOptions.map((s) => ({ value: s, label: s.toUpperCase() }))}
        />
        <PreviewThemeToggle theme={theme} onChange={setTheme} />
      </PreviewFiltersBar>

      <section className="btn-preview-stage" data-theme={theme} aria-label={`Field preview (${theme})`}>
        <div className="field-preview-columns">
          <div>
            <div className="accordion-preview-column-title">Labels & copy</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xl)' }}>
              <Field
                label="Display name"
                description="Shown next to your avatar in comments."
                placeholder="Jordan Lee"
                size={size}
              />
              <Field label="API key" optional placeholder="sk-live-…" size={size} />
              <Field
                label="Username"
                required
                defaultValue="admin"
                error="That username is taken."
                size={size}
              />
              <Field
                label="Workspace URL"
                description="Lowercase letters, numbers, and dashes."
                placeholder="acme-design"
                size={size}
              />
            </div>
          </div>
          <div>
            <div className="accordion-preview-column-title">Variants</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xl)' }}>
              <Field label="Phone" variant="tel" telPrefix="+1" placeholder="555 0100" size={size} />
              <Field label="Country" variant="select" defaultValue="United States" size={size} />
              <Field label="Ship date" variant="datefield" placeholder="YYYY-MM-DD" size={size} />
              <Field
                label="Passphrase"
                variant="password"
                required
                placeholder="••••••••"
                size={size}
              />
              <Field label="Invite code" variant="code" codeLength={6} size={size} />
              <Field label="Newsletter" variant="submittable" placeholder="Email address" size={size} />
              <Field label="Archived project" disabled defaultValue="Sunset palette exploration" size={size} />
            </div>
          </div>
        </div>

        <div className="accordion-preview-column-title" style={{ marginTop: 'var(--space-2xl)' }}>
          Matrix · variants.json sizes
        </div>
        <ul className="btn-preview-variant-list">
          {sizeOptions.map((s) => (
            <li className="btn-preview-variant-row" key={s}>
              <span className="btn-preview-variant-name">Size {s.toUpperCase()}</span>
              <div className="btn-preview-variant-actions">
                <Field label="Company" placeholder="Acme" size={s} description="One line for invoices." />
              </div>
            </li>
          ))}
        </ul>
      </section>

      <div className="subsection" style={{ marginTop: 'var(--space-3xl)' }}>
        <ButtonTokenPropertiesTable detail={detail} onSaved={onSaved ?? (() => {})} />
      </div>
    </div>
  )
}
