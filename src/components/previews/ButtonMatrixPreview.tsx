import { useMemo, useState, type ReactNode } from 'react'
import { buildButtonPreviewOverrideCss } from '../../lib/previewMdOverrides'
import { Sparkles } from 'lucide-react'
import type { ItemDetail } from '../../lib/types'
import {
  TOKEN_CRITERIA_ALL,
  type ButtonExperimentTokenCriteria,
  type ButtonExperimentSizeFilter,
} from '../../lib/buttonExperimentTokenRelevance'
import { ButtonTokenPropertiesTable } from './ButtonTokenPropertiesTable'
import { PreviewFilterSelect, PreviewFiltersBar } from './PreviewFilterSelect'
import { PreviewThemeToggle } from './PreviewThemeToggle'
import { Button } from '@ds/Button/Button'
import type { ButtonSize, ButtonVariant } from '@ds/Button/Button'
import '../../styles/button-matrix-preview.css'
import '../../styles/accordion-matrix-preview.css'

const VARIANT_ORDER: ButtonVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'special',
  'monetize',
  'destructive',
  'destructive-secondary',
]

const FALLBACK_SIZES: ButtonSize[] = ['sm', 'md', 'lg']

function iconSize(size: ButtonSize) {
  if (size === 'sm') return 12
  if (size === 'lg') return 16
  return 14
}

function variantsFromDetail(detail: ItemDetail): ButtonVariant[] {
  const raw = detail.variants?.matrix?.variant
  if (Array.isArray(raw) && raw.length) {
    const set = new Set(raw.filter((v): v is ButtonVariant => typeof v === 'string'))
    return VARIANT_ORDER.filter((v) => set.has(v))
  }
  return VARIANT_ORDER
}

function sizesFromDetail(detail: ItemDetail): ButtonSize[] {
  const raw = detail.variants?.matrix?.size
  if (Array.isArray(raw) && raw.length) {
    return raw.filter((s): s is ButtonSize => typeof s === 'string') as ButtonSize[]
  }
  return FALLBACK_SIZES
}

function variantTitle(v: ButtonVariant): string {
  if (v === 'destructive-secondary') return 'Destructive secondary'
  return v.charAt(0).toUpperCase() + v.slice(1)
}

function matrixSizeToExperimentFilter(size: ButtonSize): ButtonExperimentSizeFilter {
  if (size === 'lg') return 'lg'
  if (size === 'sm') return 'sm'
  return 'md'
}

export function ButtonMatrixPreview({
  detail,
  onSaved,
}: {
  detail: ItemDetail
  onSaved?: () => void | Promise<void>
}) {
  const variants = variantsFromDetail(detail)
  const sizeOptions = sizesFromDetail(detail)

  const [size, setSize] = useState<ButtonSize>('md')
  const [theme, setTheme] = useState<'light' | 'dark'>('dark')
  const [iconLeft, setIconLeft] = useState(true)
  const [iconRight, setIconRight] = useState(true)
  const [labelOn, setLabelOn] = useState(true)

  const resetFilters = () => {
    setSize('md')
    setTheme('dark')
    setIconLeft(true)
    setIconRight(true)
    setLabelOn(true)
  }

  const mdPreviewCss = useMemo(
    () => buildButtonPreviewOverrideCss(detail.md ?? ''),
    [detail.md, detail.mtime],
  )

  const matrixPreviewCriteria = useMemo((): ButtonExperimentTokenCriteria => {
    return {
      typeFilter: TOKEN_CRITERIA_ALL,
      sizeFilter: matrixSizeToExperimentFilter(size),
      stateFilter: 'default',
      hasLabelFilter: labelOn ? 'true' : 'false',
      hasLeftFilter: iconLeft ? 'true' : 'false',
      hasRightFilter: iconRight ? 'true' : 'false',
    }
  }, [size, labelOn, iconLeft, iconRight])

  const experimentPreviewForTokens = useMemo(
    () => ({ kind: 'button' as const, criteria: matrixPreviewCriteria, labelText: 'Click me' as const }),
    [matrixPreviewCriteria],
  )

  const rows = useMemo(() => {
    return variants.map((variant) => {
      const isz = iconSize(size)
      const leftIcon = iconLeft ? <Sparkles size={isz} aria-hidden /> : null
      const rightIcon = iconRight ? <Sparkles size={isz} aria-hidden /> : null
      const label = labelOn ? <span>Click me</span> : null

      const hasAnyIcon = iconLeft || iconRight
      const iconOnly =
        !labelOn && hasAnyIcon && ((iconLeft && !iconRight) || (!iconLeft && iconRight))

      let children: ReactNode
      if (!labelOn && !hasAnyIcon) {
        children = (
          <>
            <span className="btn-preview-fallback-dot" aria-hidden>
              ·
            </span>
            <span className="visually-hidden">Button</span>
          </>
        )
      } else if (iconOnly) {
        children = iconLeft ? leftIcon : rightIcon
      } else {
        children = (
          <>
            {leftIcon}
            {label}
            {rightIcon}
          </>
        )
      }

      return { variant, children, iconOnly }
    })
  }, [variants, size, iconLeft, iconRight, labelOn])

  return (
    <div className="btn-matrix-preview">
      {mdPreviewCss ? (
        <style data-dsm-md-preview="Button" dangerouslySetInnerHTML={{ __html: mdPreviewCss }} />
      ) : null}

      <PreviewFiltersBar onReset={resetFilters}>
        <PreviewFilterSelect
          id="btn-matrix-size"
          label="Size"
          value={size}
          onChange={setSize}
          options={sizeOptions.map((s) => ({ value: s, label: s }))}
        />
        <PreviewThemeToggle theme={theme} onChange={setTheme} />
        <PreviewFilterSelect
          id="btn-matrix-left-icon"
          label="Left icon"
          value={iconLeft ? 'on' : 'off'}
          onChange={(v) => setIconLeft(v === 'on')}
          options={[
            { value: 'on', label: 'On' },
            { value: 'off', label: 'Off' },
          ]}
        />
        <PreviewFilterSelect
          id="btn-matrix-right-icon"
          label="Right icon"
          value={iconRight ? 'on' : 'off'}
          onChange={(v) => setIconRight(v === 'on')}
          options={[
            { value: 'on', label: 'On' },
            { value: 'off', label: 'Off' },
          ]}
        />
        <PreviewFilterSelect
          id="btn-matrix-label"
          label="Label"
          value={labelOn ? 'on' : 'off'}
          onChange={(v) => setLabelOn(v === 'on')}
          options={[
            { value: 'on', label: 'On' },
            { value: 'off', label: 'Off' },
          ]}
        />
      </PreviewFiltersBar>

      <section className="btn-preview-stage" data-theme={theme} aria-label={`Button preview (${theme})`}>
        <div className="accordion-preview-column-title">All variants</div>
        <ul className="btn-preview-variant-list">
          {rows.map(({ variant, children, iconOnly }) => (
            <li className="btn-preview-variant-row" key={variant}>
              <span className="btn-preview-variant-name">{variantTitle(variant)}</span>
              <div className="btn-preview-variant-actions">
                <Button type="button" variant={variant} size={size} iconOnly={iconOnly}>
                  {children}
                </Button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <div className="subsection" style={{ marginTop: 'var(--space-3xl)' }}>
        <ButtonTokenPropertiesTable
          detail={detail}
          onSaved={onSaved ?? (() => {})}
          previewTokenCriteria={matrixPreviewCriteria}
          previewSurfaceTheme={theme}
          experimentPreview={experimentPreviewForTokens}
        />
      </div>
    </div>
  )
}
