import { useMemo, useState } from 'react'
import type { ItemDetail } from '../../lib/types'
import { Radio } from '@ds/Radio/Radio'
import { ButtonTokenPropertiesTable } from './ButtonTokenPropertiesTable'
import { PreviewFiltersBar } from './PreviewFilterSelect'
import { PreviewThemeToggle } from './PreviewThemeToggle'
import { buildRadioPreviewOverrideCss } from '../../lib/previewMdOverrides'
import '../../styles/button-matrix-preview.css'
import '../../styles/accordion-matrix-preview.css'
import '../../styles/radio-matrix-preview.css'

const GROUP_NAME = 'radio-matrix-demo'

export function RadioMatrixPreview({
  detail,
  onSaved,
}: {
  detail: ItemDetail
  onSaved?: () => void | Promise<void>
}) {
  const [theme, setTheme] = useState<'light' | 'dark'>('dark')
  const [groupValue, setGroupValue] = useState('b')

  const resetFilters = () => {
    setTheme('dark')
    setGroupValue('b')
  }

  const mdPreviewCss = useMemo(
    () => buildRadioPreviewOverrideCss(detail.md ?? ''),
    [detail.md, detail.mtime],
  )

  return (
    <div className="radio-matrix-preview">
      {mdPreviewCss ? (
        <style data-dsm-md-preview="Radio" dangerouslySetInnerHTML={{ __html: mdPreviewCss }} />
      ) : null}

      <PreviewFiltersBar onReset={resetFilters}>
        <PreviewThemeToggle theme={theme} onChange={setTheme} />
      </PreviewFiltersBar>

      <section className="btn-preview-stage" data-theme={theme} aria-label={`Radio preview (${theme})`}>
        <div className="radio-preview-columns">
          <div>
            <div className="accordion-preview-column-title">Singles</div>
            <div className="radio-preview-group-vertical">
              <Radio checked={false} onChange={() => {}} label="Unselected" name={`${GROUP_NAME}-s1`} value="u" />
              <Radio checked onChange={() => {}} label="Selected" name={`${GROUP_NAME}-s2`} value="s" />
              <Radio checked={false} onChange={() => {}} label="Disabled" name={`${GROUP_NAME}-s3`} value="d" disabled />
              <Radio
                checked={false}
                onChange={() => {}}
                label="Error"
                name={`${GROUP_NAME}-s4`}
                value="e"
                state="error"
              />
            </div>
          </div>
          <div>
            <div className="accordion-preview-column-title" id="radio-matrix-group-label">
              Group
            </div>
            <div className="radio-preview-group-vertical" role="radiogroup" aria-labelledby="radio-matrix-group-label">
              <Radio
                checked={groupValue === 'a'}
                onChange={() => setGroupValue('a')}
                label="Daily"
                name={GROUP_NAME}
                value="a"
              />
              <Radio
                checked={groupValue === 'b'}
                onChange={() => setGroupValue('b')}
                label="Weekly"
                name={GROUP_NAME}
                value="b"
              />
              <Radio
                checked={groupValue === 'c'}
                onChange={() => setGroupValue('c')}
                label="Monthly"
                name={GROUP_NAME}
                value="c"
              />
            </div>
          </div>
          <div>
            <div className="accordion-preview-column-title">Label + tag</div>
            <Radio
              checked
              onChange={() => {}}
              label="Team plan"
              tagLabel="Beta"
              name={`${GROUP_NAME}-tag`}
              value="team"
            />
          </div>
        </div>
      </section>

      <div className="subsection" style={{ marginTop: 'var(--space-3xl)' }}>
        <ButtonTokenPropertiesTable detail={detail} onSaved={onSaved ?? (() => {})} />
      </div>
    </div>
  )
}
