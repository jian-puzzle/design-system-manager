import { useMemo, useState } from 'react'
import type { ItemDetail } from '../../lib/types'
import { Switch } from '@ds/Switch/Switch'
import { ButtonTokenPropertiesTable } from './ButtonTokenPropertiesTable'
import { PreviewFilterSelect, PreviewFiltersBar } from './PreviewFilterSelect'
import { PreviewThemeToggle } from './PreviewThemeToggle'
import { buildSwitchPreviewOverrideCss } from '../../lib/previewMdOverrides'
import '../../styles/button-matrix-preview.css'
import '../../styles/accordion-matrix-preview.css'

function booleansFromMatrix(detail: ItemDetail, key: string): boolean[] | null {
  const raw = detail.variants?.matrix?.[key]
  if (!Array.isArray(raw) || raw.length === 0) return null
  const out = raw.filter((v): v is boolean => typeof v === 'boolean')
  return out.length ? out : null
}

function switchMatrixAxes(detail: ItemDetail): { on: boolean[]; disabled: boolean[] } {
  return {
    on: booleansFromMatrix(detail, 'on') ?? [false, true],
    disabled: booleansFromMatrix(detail, 'disabled') ?? [false, true],
  }
}

export function SwitchMatrixPreview({
  detail,
  onSaved,
}: {
  detail: ItemDetail
  onSaved?: () => void | Promise<void>
}) {
  const [theme, setTheme] = useState<'light' | 'dark'>('dark')
  const [visibleLabel, setVisibleLabel] = useState(true)
  const [live, setLive] = useState(true)

  const resetFilters = () => {
    setTheme('dark')
    setVisibleLabel(true)
    setLive(true)
  }

  const mdPreviewCss = useMemo(
    () => buildSwitchPreviewOverrideCss(detail.md ?? ''),
    [detail.md, detail.mtime],
  )

  const matrixAxes = useMemo(() => switchMatrixAxes(detail), [detail])

  const matrixRows = useMemo(() => {
    const rows: { on: boolean; disabled: boolean }[] = []
    for (const onVal of matrixAxes.on) {
      for (const disVal of matrixAxes.disabled) {
        rows.push({ on: onVal, disabled: disVal })
      }
    }
    return rows
  }, [matrixAxes])

  function comboTitle(onVal: boolean, disabledVal: boolean) {
    const state = onVal ? 'On' : 'Off'
    const mode = disabledVal ? 'Disabled' : 'Default'
    return `${state} · ${mode}`
  }

  return (
    <div className="btn-matrix-preview">
      {mdPreviewCss ? (
        <style data-dsm-md-preview="Switch" dangerouslySetInnerHTML={{ __html: mdPreviewCss }} />
      ) : null}

      <PreviewFiltersBar onReset={resetFilters}>
        <PreviewThemeToggle theme={theme} onChange={setTheme} />
        <PreviewFilterSelect
          id="switch-visible-label"
          label="Visible label"
          value={visibleLabel ? 'on' : 'off'}
          onChange={(v) => setVisibleLabel(v === 'on')}
          options={[
            { value: 'on', label: 'On' },
            { value: 'off', label: 'Off' },
          ]}
        />
      </PreviewFiltersBar>

      <section className="btn-preview-stage" data-theme={theme} aria-label={`Switch preview (${theme})`}>
        <div className="accordion-preview-columns">
          <div>
            <div className="accordion-preview-column-title">States</div>
            <div className="switch-preview-stack">
              <Switch
                on={false}
                onChange={() => {}}
                {...(visibleLabel ? { label: 'Off' } : { ariaLabel: 'Off' })}
              />
              <Switch on onChange={() => {}} {...(visibleLabel ? { label: 'On' } : { ariaLabel: 'On' })} />
              <Switch
                on={false}
                onChange={() => {}}
                disabled
                {...(visibleLabel ? { label: 'Disabled' } : { ariaLabel: 'Disabled' })}
              />
              <Switch
                on
                onChange={() => {}}
                disabled
                {...(visibleLabel ? { label: 'Disabled on' } : { ariaLabel: 'Disabled on' })}
              />
            </div>
          </div>
          <div>
            <div className="accordion-preview-column-title">Interactive</div>
            <div className="switch-preview-stack">
              <Switch
                on={live}
                onChange={setLive}
                {...(visibleLabel ? { label: 'Push notifications' } : { ariaLabel: 'Push notifications' })}
              />
            </div>
          </div>
        </div>

        <div className="accordion-preview-column-title" style={{ marginTop: 'var(--space-2xl)' }}>
          Matrix · variants.json
        </div>
        <ul className="btn-preview-variant-list">
          {matrixRows.map(({ on: ov, disabled: dv }) => (
            <li className="btn-preview-variant-row" key={`${ov}-${dv}`}>
              <span className="btn-preview-variant-name">{comboTitle(ov, dv)}</span>
              <div className="btn-preview-variant-actions">
                <Switch
                  on={ov}
                  disabled={dv}
                  onChange={() => {}}
                  {...(visibleLabel
                    ? { label: 'Toggle' }
                    : { ariaLabel: `${comboTitle(ov, dv)} toggle` })}
                />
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
