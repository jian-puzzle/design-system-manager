import { useMemo, useState } from 'react'
import { buildModalPreviewOverrideCss } from '../../lib/previewMdOverrides'
import type { ItemDetail } from '../../lib/types'
import { Modal } from '@ds/Modal/Modal'
import { ButtonTokenPropertiesTable } from './ButtonTokenPropertiesTable'
import { PreviewFiltersBar } from './PreviewFilterSelect'
import { PreviewThemeToggle } from './PreviewThemeToggle'
import '../../styles/button-matrix-preview.css'
import '../../styles/accordion-matrix-preview.css'
import '../../styles/modal-matrix-preview.css'

export function ModalMatrixPreview({
  detail,
  onSaved,
}: {
  detail: ItemDetail
  onSaved?: () => void | Promise<void>
}) {
  const [theme, setTheme] = useState<'light' | 'dark'>('dark')

  const resetFilters = () => setTheme('dark')

  const mdPreviewCss = useMemo(
    () => buildModalPreviewOverrideCss(detail.md ?? ''),
    [detail.md, detail.mtime],
  )

  return (
    <div className="btn-matrix-preview modal-matrix-preview">
      {mdPreviewCss ? (
        <style data-dsm-md-preview="Modal" dangerouslySetInnerHTML={{ __html: mdPreviewCss }} />
      ) : null}

      <PreviewFiltersBar onReset={resetFilters}>
        <PreviewThemeToggle theme={theme} onChange={setTheme} />
      </PreviewFiltersBar>

      <section className="btn-preview-stage" data-theme={theme} aria-label={`Modal preview (${theme})`}>
        <div className="modal-preview-grid">
          <div className="modal-preview-column">
            <div className="accordion-preview-column-title">Destructive confirm</div>
            <Modal
              title="Delete project?"
              primaryLabel="Delete"
              secondaryLabel="Cancel"
              onPrimary={() => {}}
              onSecondary={() => {}}
              onClose={() => {}}
            >
              This action is permanent. Are you sure you want to continue?
            </Modal>
          </div>
          <div className="modal-preview-column">
            <div className="accordion-preview-column-title">Neutral dialog</div>
            <Modal
              title="Save changes?"
              primaryLabel="Save"
              secondaryLabel="Discard"
              onPrimary={() => {}}
              onSecondary={() => {}}
              onClose={() => {}}
            >
              You have unsaved edits. Save before closing?
            </Modal>
          </div>
        </div>
      </section>

      <div className="subsection" style={{ marginTop: 'var(--space-3xl)' }}>
        <ButtonTokenPropertiesTable detail={detail} onSaved={onSaved ?? (() => {})} />
      </div>
    </div>
  )
}
