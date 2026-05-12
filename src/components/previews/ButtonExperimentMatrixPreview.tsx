import { Fragment, useMemo, useState, type ReactNode } from 'react'
import type { ButtonExperimentTokenCriteria } from '../../lib/buttonExperimentTokenRelevance'
import { buildButtonExperimentPreviewOverrideCss } from '../../lib/previewMdOverrides'
import { ChevronRight, Loader2, Plus, Sparkles, Star } from 'lucide-react'
import type { ItemDetail } from '../../lib/types'
import { ButtonTokenPropertiesTable } from './ButtonTokenPropertiesTable'
import { PreviewFilterSelect, PreviewFiltersBar } from './PreviewFilterSelect'
import { PreviewThemeToggle } from './PreviewThemeToggle'
import { Button } from '@ds/Button/Button'
import type { ButtonSize, ButtonVariant } from '@ds/Button/Button'
import '../../styles/button-matrix-preview.css'

const ALL = 'all' as const

const VARIANT_ORDER: ButtonVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'special',
  'monetize',
  'destructive',
  'destructive-secondary',
]

type SizeFilter = 'lg' | 'md' | 'sm' | 'xs'
type SizeFilterValue = typeof ALL | SizeFilter

const SIZE_FILTERS: { id: SizeFilter; label: string; hint?: string }[] = [
  { id: 'lg', label: 'L (44)' },
  { id: 'md', label: 'M (36)' },
  { id: 'sm', label: 'S (28)' },
  { id: 'xs', label: 'XS (20)', hint: 'Uses sm height tokens until xs is added to Button' },
]

function buttonSizeFromFilter(f: SizeFilter): ButtonSize {
  return f === 'lg' ? 'lg' : f === 'md' ? 'md' : 'sm'
}

type PreviewState = 'default' | 'disabled' | 'focused' | 'hover' | 'loading' | 'pressed'
type StateFilterValue = typeof ALL | PreviewState

const STATE_FILTERS: { id: PreviewState; label: string }[] = [
  { id: 'default', label: 'Default' },
  { id: 'disabled', label: 'Disabled' },
  { id: 'focused', label: 'Focused' },
  { id: 'hover', label: 'Hover' },
  { id: 'loading', label: 'Loading' },
  { id: 'pressed', label: 'Pressed' },
]

type IconChoice = 'star' | 'sparkles' | 'plus' | 'chevron'
type IconFilterValue = typeof ALL | IconChoice
type BoolFilterValue = typeof ALL | 'true' | 'false'

const LEFT_ICON_OPTIONS: { id: IconChoice; label: string }[] = [
  { id: 'sparkles', label: 'Sparkles' },
  { id: 'star', label: 'Star' },
  { id: 'plus', label: 'Plus' },
  { id: 'chevron', label: 'Chevron' },
]

const RIGHT_ICON_OPTIONS: { id: IconChoice; label: string }[] = [
  { id: 'star', label: 'Star' },
  { id: 'sparkles', label: 'Sparkles' },
  { id: 'plus', label: 'Plus' },
  { id: 'chevron', label: 'Chevron' },
]

type LeafCombo = {
  hl: boolean
  hiL: boolean
  hiR: boolean
  li: IconChoice
  ri: IconChoice
}

function variantsFromDetail(detail: ItemDetail): ButtonVariant[] {
  const raw = detail.variants?.matrix?.variant
  if (Array.isArray(raw) && raw.length) {
    const set = new Set(raw.filter((v): v is ButtonVariant => typeof v === 'string'))
    return VARIANT_ORDER.filter((v) => set.has(v))
  }
  return VARIANT_ORDER
}

function variantTitle(v: ButtonVariant): string {
  if (v === 'destructive-secondary') return 'Destructive secondary'
  return v.charAt(0).toUpperCase() + v.slice(1)
}

function iconSize(size: ButtonSize): number {
  if (size === 'sm') return 12
  if (size === 'lg') return 16
  return 14
}

function renderIcon(choice: IconChoice, px: number) {
  switch (choice) {
    case 'star':
      return <Star size={px} aria-hidden />
    case 'plus':
      return <Plus size={px} aria-hidden />
    case 'chevron':
      return <ChevronRight size={px} aria-hidden />
    default:
      return <Sparkles size={px} aria-hidden />
  }
}

function boolList(v: BoolFilterValue): boolean[] {
  if (v === ALL) return [true, false]
  return [v === 'true']
}

function iconChoices(v: IconFilterValue, options: { id: IconChoice; label: string }[]): IconChoice[] {
  if (v === ALL) return options.map((o) => o.id)
  return [v]
}

function buildSlotChildren(args: {
  previewState: PreviewState
  hasLabel: boolean
  labelText: string
  hasLeftIcon: boolean
  hasRightIcon: boolean
  leftIcon: IconChoice
  rightIcon: IconChoice
  size: ButtonSize
}): { children: ReactNode; iconOnly: boolean } {
  const { previewState, hasLabel, labelText, hasLeftIcon, hasRightIcon, leftIcon, rightIcon, size } = args
  const isz = iconSize(size)
  const left = hasLeftIcon ? renderIcon(leftIcon, isz) : null
  const right = hasRightIcon ? renderIcon(rightIcon, isz) : null
  const label = hasLabel && labelText.trim() ? <span>{labelText.trim()}</span> : null

  const hasAnyIcon = hasLeftIcon || hasRightIcon
  const iconOnly =
    !hasLabel && hasAnyIcon && ((hasLeftIcon && !hasRightIcon) || (!hasLeftIcon && hasRightIcon))

  let children: ReactNode
  if (previewState === 'loading' && iconOnly) {
    children = <Loader2 className="btn-experiment-spin" size={isz} aria-hidden />
  } else if (previewState === 'loading') {
    children = (
      <>
        <Loader2 className="btn-experiment-spin" size={isz} aria-hidden />
        {left}
        {label}
        {right}
      </>
    )
  } else if (!hasLabel && !hasAnyIcon) {
    children = (
      <>
        <span className="btn-preview-fallback-dot" aria-hidden>
          ·
        </span>
        <span className="visually-hidden">Button</span>
      </>
    )
  } else if (iconOnly) {
    children = hasLeftIcon ? left : right
  } else {
    children = (
      <>
        {left}
        {label}
        {right}
      </>
    )
  }

  return { children, iconOnly }
}

export function ButtonExperimentMatrixPreview({
  detail,
  onSaved,
}: {
  detail: ItemDetail
  onSaved?: () => void | Promise<void>
}) {
  const variants = variantsFromDetail(detail)
  const [typeFilter, setTypeFilter] = useState<typeof ALL | ButtonVariant>(ALL)
  const [sizeFilter, setSizeFilter] = useState<SizeFilterValue>('md')
  const [theme, setTheme] = useState<'light' | 'dark'>('dark')
  const [stateFilter, setStateFilter] = useState<StateFilterValue>('default')
  const [hasLabelFilter, setHasLabelFilter] = useState<BoolFilterValue>('true')
  const [labelText, setLabelText] = useState('Click me')
  const [hasLeftFilter, setHasLeftFilter] = useState<BoolFilterValue>('true')
  const [hasRightFilter, setHasRightFilter] = useState<BoolFilterValue>('true')
  const [leftIconFilter, setLeftIconFilter] = useState<IconFilterValue>('sparkles')
  const [rightIconFilter, setRightIconFilter] = useState<IconFilterValue>('star')

  const resetFilters = () => {
    setTypeFilter(ALL)
    setSizeFilter('md')
    setTheme('dark')
    setStateFilter('default')
    setHasLabelFilter('true')
    setLabelText('Click me')
    setHasLeftFilter('true')
    setHasRightFilter('true')
    setLeftIconFilter('sparkles')
    setRightIconFilter('star')
  }

  const mdPreviewCss = useMemo(
    () => buildButtonExperimentPreviewOverrideCss(detail.md ?? ''),
    [detail.md, detail.mtime],
  )

  const filteredVariants = useMemo(() => {
    if (typeFilter === ALL) return variants
    return variants.filter((v) => v === typeFilter)
  }, [variants, typeFilter])

  const sizeSteps = useMemo((): SizeFilter[] => {
    if (sizeFilter === ALL) return ['lg', 'md', 'sm', 'xs']
    return [sizeFilter]
  }, [sizeFilter])

  const stateSteps = useMemo((): PreviewState[] => {
    if (stateFilter === ALL) return STATE_FILTERS.map((s) => s.id)
    return [stateFilter]
  }, [stateFilter])

  const multiState = stateSteps.length > 1
  const multiSize = sizeSteps.length > 1
  const matrix = multiState && multiSize

  /** Size×state grid: keep one representative label/icon combo so the grid stays readable. */
  const narrowLeaf = matrix || multiState || multiSize

  const leafCombos = useMemo((): LeafCombo[] => {
    if (narrowLeaf) {
      const li = (leftIconFilter === ALL ? 'sparkles' : leftIconFilter) as IconChoice
      const ri = (rightIconFilter === ALL ? 'star' : rightIconFilter) as IconChoice
      return [
        {
          hl: hasLabelFilter !== 'false',
          hiL: hasLeftFilter !== 'false',
          hiR: hasRightFilter !== 'false',
          li,
          ri,
        },
      ]
    }
    const out: LeafCombo[] = []
    for (const hl of boolList(hasLabelFilter)) {
      for (const hiL of boolList(hasLeftFilter)) {
        for (const hiR of boolList(hasRightFilter)) {
          for (const li of iconChoices(leftIconFilter, LEFT_ICON_OPTIONS)) {
            for (const ri of iconChoices(rightIconFilter, RIGHT_ICON_OPTIONS)) {
              out.push({ hl, hiL, hiR, li, ri })
            }
          }
        }
      }
    }
    return out
  }, [
    narrowLeaf,
    hasLabelFilter,
    hasLeftFilter,
    hasRightFilter,
    leftIconFilter,
    rightIconFilter,
  ])

  const useSimpleVariantList = !matrix && !multiState && !multiSize && leafCombos.length === 1

  const typeOptions = useMemo(
    () => [{ value: ALL, label: 'All types' }, ...variants.map((v) => ({ value: v, label: variantTitle(v) }))],
    [variants],
  )

  const sizeOptions = useMemo(
    () => [{ value: ALL, label: 'All sizes' }, ...SIZE_FILTERS.map((s) => ({ value: s.id, label: s.label }))],
    [],
  )

  const stateOptions = useMemo(
    () => [{ value: ALL, label: 'All states' }, ...STATE_FILTERS.map((s) => ({ value: s.id, label: s.label }))],
    [],
  )

  const boolSelectOptions = [
    { value: ALL, label: 'All' },
    { value: 'true', label: 'True' },
    { value: 'false', label: 'False' },
  ]

  const leftIconOptions = useMemo(
    () => [{ value: ALL, label: 'All' }, ...LEFT_ICON_OPTIONS.map((o) => ({ value: o.id, label: o.label }))],
    [],
  )
  const rightIconOptions = useMemo(
    () => [{ value: ALL, label: 'All' }, ...RIGHT_ICON_OPTIONS.map((o) => ({ value: o.id, label: o.label }))],
    [],
  )

  const stageStateAttr = stateFilter !== ALL && !multiState ? stateFilter : undefined

  const tokenTableCriteria = useMemo((): ButtonExperimentTokenCriteria => {
    return {
      typeFilter,
      sizeFilter,
      stateFilter,
      hasLabelFilter,
      hasLeftFilter,
      hasRightFilter,
    }
  }, [typeFilter, sizeFilter, stateFilter, hasLabelFilter, hasLeftFilter, hasRightFilter])

  const renderButton = (
    variant: ButtonVariant,
    sz: SizeFilter,
    st: PreviewState,
    leaf: LeafCombo,
    key: string,
    opts: { shell: boolean; label: string | null },
  ) => {
    const size = buttonSizeFromFilter(sz)
    const { children, iconOnly } = buildSlotChildren({
      previewState: st,
      hasLabel: leaf.hl,
      labelText,
      hasLeftIcon: leaf.hiL,
      hasRightIcon: leaf.hiR,
      leftIcon: leaf.li,
      rightIcon: leaf.ri,
      size,
    })
    const btn = (
      <Button
        type="button"
        variant={variant}
        size={size}
        iconOnly={iconOnly}
        disabled={st === 'disabled'}
        aria-busy={st === 'loading'}
      >
        {children}
      </Button>
    )
    if (!opts.shell) return <Fragment key={key}>{btn}</Fragment>
    return (
      <div className="btn-exp-state-sim" data-button-preview-state={st} key={key}>
        {opts.label ? <span className="btn-exp-state-label">{opts.label}</span> : null}
        {btn}
      </div>
    )
  }

  const previewGrid = (
    <div className="btn-exp-all-states">
      {filteredVariants.map((variant) => (
        <div className="btn-exp-variant-block" key={variant}>
          <div className="accordion-preview-column-title">{variantTitle(variant)}</div>

          {matrix ? (
            <div className="btn-exp-size-block">
              {sizeSteps.map((sz) => (
                <div key={sz}>
                  <div className="btn-exp-size-label">{SIZE_FILTERS.find((s) => s.id === sz)?.label ?? sz}</div>
                  <div className="btn-exp-states-row">
                    {stateSteps.flatMap((st) =>
                      leafCombos.map((leaf, i) =>
                        renderButton(variant, sz, st, leaf, `${variant}-${sz}-${st}-${i}`, {
                          shell: true,
                          label: STATE_FILTERS.find((x) => x.id === st)?.label ?? st,
                        }),
                      ),
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : multiState ? (
            <div className="btn-exp-states-row">
              {stateSteps.flatMap((st) =>
                leafCombos.flatMap((leaf, i) =>
                  sizeSteps.map((sz) =>
                    renderButton(variant, sz, st, leaf, `${variant}-${st}-${sz}-${i}`, {
                      shell: true,
                      label: STATE_FILTERS.find((x) => x.id === st)?.label ?? st,
                    }),
                  ),
                ),
              )}
            </div>
          ) : multiSize ? (
            <div className="btn-exp-states-row">
              {sizeSteps.flatMap((sz) =>
                leafCombos.flatMap((leaf, i) =>
                  stateSteps.map((st) =>
                    renderButton(variant, sz, st, leaf, `${variant}-${sz}-${st}-${i}`, {
                      shell: true,
                      label: SIZE_FILTERS.find((x) => x.id === sz)?.label ?? sz,
                    }),
                  ),
                ),
              )}
            </div>
          ) : (
            <div className="btn-exp-states-row">
              {leafCombos.flatMap((leaf, i) =>
                sizeSteps.flatMap((sz) =>
                  stateSteps.map((st) =>
                    renderButton(variant, sz, st, leaf, `${variant}-${i}-${sz}-${st}`, {
                      shell: leafCombos.length > 1,
                      label: leafCombos.length > 1 ? `Combo · ${i + 1}` : null,
                    }),
                  ),
                ),
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  )

  return (
    <div className="btn-matrix-preview btn-experiment-matrix-preview">
      {mdPreviewCss ? (
        <style
          data-dsm-md-preview="ButtonExperiment"
          dangerouslySetInnerHTML={{ __html: mdPreviewCss }}
        />
      ) : null}

      <PreviewFiltersBar onReset={resetFilters}>
        <PreviewThemeToggle theme={theme} onChange={setTheme} />

        <PreviewFilterSelect
          id="btn-exp-type"
          label="Type"
          value={typeFilter}
          onChange={(v) => setTypeFilter(v === ALL ? ALL : (v as ButtonVariant))}
          options={typeOptions}
        />

        <PreviewFilterSelect
          id="btn-exp-size"
          label="Size"
          value={sizeFilter}
          onChange={(v) => setSizeFilter(v === ALL ? ALL : (v as SizeFilter))}
          options={sizeOptions}
          selectTitle={
            sizeFilter !== ALL ? SIZE_FILTERS.find((s) => s.id === sizeFilter)?.hint : undefined
          }
        />

        <PreviewFilterSelect
          id="btn-exp-state"
          label="State"
          value={stateFilter}
          onChange={(v) => setStateFilter(v === ALL ? ALL : (v as PreviewState))}
          options={stateOptions}
        />

        <PreviewFilterSelect
          id="btn-exp-has-label"
          label="hasLabel?"
          value={hasLabelFilter}
          onChange={(v) => setHasLabelFilter(v as BoolFilterValue)}
          options={boolSelectOptions}
        />

        <div className="prop-control btn-experiment-label-field">
          <label className="prop-control-label" htmlFor="btn-exp-label">
            Label
          </label>
          <input
            id="btn-exp-label"
            type="text"
            className="hue-edit-text btn-experiment-label-input"
            value={labelText}
            onChange={(e) => setLabelText(e.target.value)}
            placeholder="Button label"
            disabled={hasLabelFilter === 'false'}
            aria-label="Button label text"
          />
        </div>

        <PreviewFilterSelect
          id="btn-exp-has-left"
          label="hasLeftIcon?"
          value={hasLeftFilter}
          onChange={(v) => setHasLeftFilter(v as BoolFilterValue)}
          options={boolSelectOptions}
        />

        <PreviewFilterSelect
          id="btn-exp-left-icon"
          label="Left icon"
          value={leftIconFilter}
          onChange={(v) => setLeftIconFilter(v as IconFilterValue)}
          options={leftIconOptions}
          disabled={hasLeftFilter === 'false'}
        />

        <PreviewFilterSelect
          id="btn-exp-has-right"
          label="hasRightIcon?"
          value={hasRightFilter}
          onChange={(v) => setHasRightFilter(v as BoolFilterValue)}
          options={boolSelectOptions}
        />

        <PreviewFilterSelect
          id="btn-exp-right-icon"
          label="Right icon"
          value={rightIconFilter}
          onChange={(v) => setRightIconFilter(v as IconFilterValue)}
          options={rightIconOptions}
          disabled={hasRightFilter === 'false'}
        />
      </PreviewFiltersBar>

      <section
        className="btn-preview-stage"
        data-theme={theme}
        {...(stageStateAttr ? { 'data-button-preview-state': stageStateAttr } : {})}
        aria-label={`Button experiment preview (${theme}${stageStateAttr ? `, ${stageStateAttr}` : ''})`}
      >
        {filteredVariants.length === 0 ? (
          <div className="empty">No variants match the Type filter.</div>
        ) : useSimpleVariantList ? (
          <>
            <div className="accordion-preview-column-title">Types (filtered)</div>
            <ul className="btn-preview-variant-list">
              {filteredVariants.map((variant) => {
                const leaf = leafCombos[0]!
                const sz = sizeSteps[0]!
                const st = stateSteps[0]!
                const size = buttonSizeFromFilter(sz)
                const { children, iconOnly } = buildSlotChildren({
                  previewState: st,
                  hasLabel: leaf.hl,
                  labelText,
                  hasLeftIcon: leaf.hiL,
                  hasRightIcon: leaf.hiR,
                  leftIcon: leaf.li,
                  rightIcon: leaf.ri,
                  size,
                })
                return (
                  <li className="btn-preview-variant-row" key={variant}>
                    <span className="btn-preview-variant-name">{variantTitle(variant)}</span>
                    <div className="btn-preview-variant-actions">
                      <Button
                        type="button"
                        variant={variant}
                        size={size}
                        iconOnly={iconOnly}
                        disabled={st === 'disabled'}
                        aria-busy={st === 'loading'}
                      >
                        {children}
                      </Button>
                    </div>
                  </li>
                )
              })}
            </ul>
          </>
        ) : (
          previewGrid
        )}
      </section>

      <div className="subsection" style={{ marginTop: 'var(--space-3xl)' }}>
        <ButtonTokenPropertiesTable
          detail={detail}
          onSaved={onSaved ?? (() => {})}
          previewTokenCriteria={tokenTableCriteria}
          previewSurfaceTheme={theme}
          experimentPreview={{ kind: 'button', criteria: tokenTableCriteria, labelText }}
        />
      </div>
    </div>
  )
}
