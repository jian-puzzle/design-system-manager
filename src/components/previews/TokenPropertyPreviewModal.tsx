import { Fragment, useMemo, type CSSProperties, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { Button } from '@ds/Button/Button'
import type { ButtonSize, ButtonVariant } from '@ds/Button/Button'
import { Accordion } from '@ds/Accordion/Accordion'
import { Checkbox } from '@ds/Checkbox/Checkbox'
import { Field } from '@ds/Field/Field'
import { Menu } from '@ds/Menu/Menu'
import type { MenuSection } from '@ds/Menu/Menu'
import { MetricCard } from '@ds/MetricCard/MetricCard'
import type { MetricCardSize, MetricCardVisualState } from '@ds/MetricCard/MetricCard'
import { Modal } from '@ds/Modal/Modal'
import { Radio } from '@ds/Radio/Radio'
import { Switch } from '@ds/Switch/Switch'
import { ChevronRight, Loader2, Plus, Sparkles, Star } from 'lucide-react'
import type { ItemDetail } from '../../lib/types'
import '../../styles/button-matrix-preview.css'
import '../../styles/accordion-matrix-preview.css'
import '../../styles/radio-matrix-preview.css'
import '../../styles/checkbox-matrix-preview.css'
import '../../styles/field-matrix-preview.css'
import '../../styles/modal-matrix-preview.css'
import { buildComponentPreviewOverrideCss } from '../../lib/previewMdOverrides'
import {
  inferButtonPropertyPreviewScope,
  intersectButtonPreviewScopeWithExperiment,
  type ButtonPropertyPreviewScope,
} from '../../lib/buttonTokenEditPreviewScope'
import {
  type ButtonExperimentTokenCriteria,
  TOKEN_CRITERIA_ALL,
} from '../../lib/buttonExperimentTokenRelevance'
import type { AccordionExperimentTokenCriteria } from '../../lib/accordionExperimentTokenRelevance'
import { AccordionExperimentPreviewStage } from './AccordionExperimentPreviewCore'

const VARIANT_ORDER: ButtonVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'special',
  'monetize',
  'destructive',
  'destructive-secondary',
]

type SizeF = 'lg' | 'md' | 'sm' | 'xs'
type PreviewState = 'default' | 'disabled' | 'focused' | 'hover' | 'loading' | 'pressed'
type IconChoice = 'star' | 'sparkles' | 'plus' | 'chevron'

const MENU_DEMO: MenuSection[] = [
  {
    items: [
      { id: 'rename', label: 'Rename', hasLeftIcon: true, shortcut: 'R' },
      { id: 'duplicate', label: 'Duplicate', shortcut: '⌘D', active: true },
    ],
  },
  {
    title: 'Danger zone',
    items: [{ id: 'delete', label: 'Delete', danger: true, hasLeftIcon: true, shortcut: '⌫' }],
  },
]

const ACC_OUTLINED = [
  { id: 'a', title: 'What are design tokens?', body: 'Named values that keep UI consistent.' },
  { id: 'b', title: 'How do themes work?', body: 'Flip data-theme on the root element.' },
]

const LINE_CHART = [3, 4, 3, 5, 6, 5, 7, 6, 8, 9, 8, 10]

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

function buttonSizeFromFilter(f: SizeF): ButtonSize {
  return f === 'lg' ? 'lg' : f === 'md' ? 'md' : 'sm'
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

function previewShellClass(name: string): string {
  switch (name) {
    case 'ButtonExperiment':
      return 'btn-experiment-matrix-preview'
    case 'AccordionExperiment':
      return 'accordion-experiment-matrix-preview'
    case 'Accordion':
      return 'accordion-matrix-preview'
    case 'Radio':
      return 'radio-matrix-preview'
    case 'Checkbox':
      return 'checkbox-matrix-preview'
    case 'Field':
      return 'btn-matrix-preview field-matrix-preview'
    case 'Modal':
      return 'btn-matrix-preview modal-matrix-preview'
    case 'Menu':
      return 'btn-matrix-preview menu-matrix-preview'
    case 'MetricCard':
      return 'btn-matrix-preview metric-card-matrix-preview'
    case 'Switch':
      return 'btn-matrix-preview'
    default:
      return 'btn-matrix-preview'
  }
}

function sizeStepLabel(sz: SizeF): string {
  if (sz === 'lg') return 'L (44)'
  if (sz === 'md') return 'M (36)'
  if (sz === 'sm') return 'S (28)'
  return 'XS (20)'
}

/** Renders variant × size × state grid from a scoped property preview (token edit panel). */
function PropertyScopeButtonPreview({
  theme,
  labelText,
  scope,
}: {
  theme: 'light' | 'dark'
  labelText: string
  scope: Extract<ButtonPropertyPreviewScope, { kind: 'scoped' }>
}) {
  const li: IconChoice = 'sparkles'
  const ri: IconChoice = 'star'
  const { hl, hiL, hiR } = scope.leaf

  if (scope.variants.length === 0 || scope.sizes.length === 0 || scope.states.length === 0) {
    return (
      <section className="btn-preview-stage" data-theme={theme}>
        <p className="empty" style={{ margin: 0 }}>
          No buttons match the current preview filters for this property.
        </p>
      </section>
    )
  }

  const multiState = scope.states.length > 1
  const multiSize = scope.sizes.length > 1
  const matrix = multiState && multiSize
  const stageUniform =
    scope.states.length === 1 && scope.states[0] !== 'default' ? scope.states[0] : undefined

  const renderOne = (
    variant: ButtonVariant,
    sz: SizeF,
    st: PreviewState,
    key: string,
    shell: boolean,
    cellLabel: string | null,
  ) => {
    const size = buttonSizeFromFilter(sz)
    const { children, iconOnly } = buildSlotChildren({
      previewState: st,
      hasLabel: hl,
      labelText,
      hasLeftIcon: hiL,
      hasRightIcon: hiR,
      leftIcon: li,
      rightIcon: ri,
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
    if (!shell) return <Fragment key={key}>{btn}</Fragment>
    return (
      <div className="btn-exp-state-sim" data-button-preview-state={st} key={key}>
        {cellLabel ? <span className="btn-exp-state-label">{cellLabel}</span> : null}
        {btn}
      </div>
    )
  }

  const shellFor = (st: PreviewState) => !stageUniform && st !== 'default'

  return (
    <section
      className="btn-preview-stage"
      data-theme={theme}
      {...(stageUniform ? { 'data-button-preview-state': stageUniform } : {})}
      aria-label="Scoped token preview"
    >
      {scope.variants.map((variant) => (
        <div key={variant} className="btn-exp-variant-block" style={{ marginBottom: 'var(--space-xl)' }}>
          <div className="accordion-preview-column-title">{variantTitle(variant)}</div>
          {matrix ? (
            <div className="btn-exp-size-block">
              {scope.sizes.map((sz) => (
                <div key={sz}>
                  <div className="btn-exp-size-label">{sizeStepLabel(sz)}</div>
                  <div className="btn-exp-states-row">
                    {scope.states.flatMap((st) =>
                      renderOne(variant, sz, st, `${variant}-${sz}-${st}`, shellFor(st), st),
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : multiState ? (
            <div className="btn-exp-states-row">
              {scope.states.flatMap((st) =>
                scope.sizes.map((sz) =>
                  renderOne(variant, sz, st, `${variant}-${st}-${sz}`, shellFor(st), st),
                ),
              )}
            </div>
          ) : multiSize ? (
            <div className="btn-exp-size-block">
              {scope.sizes.map((sz) => (
                <div key={sz}>
                  <div className="btn-exp-size-label">{sizeStepLabel(sz)}</div>
                  <div className="btn-exp-states-row">
                    {scope.states.map((st) =>
                      renderOne(variant, sz, st, `${variant}-${sz}-${st}`, shellFor(st), null),
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="btn-exp-states-row">
              {scope.sizes.flatMap((sz) =>
                scope.states.map((st) =>
                  renderOne(variant, sz, st, `${variant}-${sz}-${st}`, shellFor(st), null),
                ),
              )}
            </div>
          )}
        </div>
      ))}
    </section>
  )
}

function ModalDemoBody({ theme }: { theme: 'light' | 'dark' }) {
  return (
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
            This action is permanent. Continue?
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
            You have unsaved edits.
          </Modal>
        </div>
      </div>
    </section>
  )
}

function ButtonExperimentStrip({
  detail,
  theme,
  criteria,
  labelText,
  limit,
  propertyScope,
}: {
  detail: ItemDetail
  theme: 'light' | 'dark'
  criteria: ButtonExperimentTokenCriteria
  labelText: string
  limit: boolean
  propertyScope?: Extract<ButtonPropertyPreviewScope, { kind: 'scoped' }> | null
}) {
  if (propertyScope) {
    return <PropertyScopeButtonPreview theme={theme} labelText={labelText} scope={propertyScope} />
  }

  const ALL = TOKEN_CRITERIA_ALL
  const variants = variantsFromDetail(detail)
  const filteredVariants =
    criteria.typeFilter === ALL ? variants : variants.filter((v) => v === criteria.typeFilter)

  const sizeSteps: SizeF[] =
    criteria.sizeFilter === ALL ? ['lg', 'md', 'sm', 'xs'] : [criteria.sizeFilter as SizeF]
  const stateSteps: PreviewState[] =
    criteria.stateFilter === ALL
      ? ['default', 'disabled', 'focused', 'hover', 'loading', 'pressed']
      : [criteria.stateFilter as PreviewState]

  const multiState = stateSteps.length > 1
  const multiSize = sizeSteps.length > 1
  const matrix = multiState && multiSize

  const leaf = {
    hl: criteria.hasLabelFilter !== 'false',
    hiL: criteria.hasLeftFilter !== 'false',
    hiR: criteria.hasRightFilter !== 'false',
    li: 'sparkles' as IconChoice,
    ri: 'star' as IconChoice,
  }

  const stageStateAttr =
    limit && criteria.stateFilter !== ALL && !multiState ? (criteria.stateFilter as PreviewState) : undefined

  const renderOne = (variant: ButtonVariant, sz: SizeF, st: PreviewState, key: string, shell: boolean, label: string | null) => {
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
    if (!shell) return <Fragment key={key}>{btn}</Fragment>
    return (
      <div className="btn-exp-state-sim" data-button-preview-state={st} key={key}>
        {label ? <span className="btn-exp-state-label">{label}</span> : null}
        {btn}
      </div>
    )
  }

  if (!limit) {
    const sz: SizeF = 'md'
    const st: PreviewState =
      criteria.stateFilter === TOKEN_CRITERIA_ALL ? 'default' : (criteria.stateFilter as PreviewState)
    const stageAttrUnlimited =
      criteria.stateFilter !== TOKEN_CRITERIA_ALL ? (criteria.stateFilter as PreviewState) : undefined
    return (
      <section
        className="btn-preview-stage"
        data-theme={theme}
        {...(stageAttrUnlimited ? { 'data-button-preview-state': stageAttrUnlimited } : {})}
        aria-label="Button experiment preview"
      >
        <div className="accordion-preview-column-title">All variants</div>
        <ul className="btn-preview-variant-list">
          {filteredVariants.map((variant) => {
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
      </section>
    )
  }

  return (
    <section
      className="btn-preview-stage"
      data-theme={theme}
      {...(stageStateAttr ? { 'data-button-preview-state': stageStateAttr } : {})}
      aria-label="Filtered button experiment preview"
    >
      <div className="btn-exp-all-states">
        {filteredVariants.map((variant) => (
          <div className="btn-exp-variant-block" key={variant}>
            <div className="accordion-preview-column-title">{variantTitle(variant)}</div>
            {matrix ? (
              <div className="btn-exp-size-block">
                {sizeSteps.map((sz) => (
                  <div key={sz}>
                    <div className="btn-exp-size-label">{sz.toUpperCase()}</div>
                    <div className="btn-exp-states-row">
                      {stateSteps.flatMap((st) =>
                        renderOne(variant, sz, st, `${variant}-${sz}-${st}`, true, st),
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : multiState ? (
              <div className="btn-exp-states-row">
                {stateSteps.flatMap((st) =>
                  sizeSteps.map((sz) => renderOne(variant, sz, st, `${variant}-${st}-${sz}`, true, st)),
                )}
              </div>
            ) : multiSize ? (
              <div className="btn-exp-states-row">
                {sizeSteps.flatMap((sz) =>
                  stateSteps.map((st) => renderOne(variant, sz, st, `${variant}-${sz}-${st}`, true, sz)),
                )}
              </div>
            ) : (
              <div className="btn-exp-states-row">
                {sizeSteps.flatMap((sz) =>
                  stateSteps.map((st) =>
                    renderOne(variant, sz, st, `${variant}-${sz}-${st}`, false, null),
                  ),
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  )
}

function ModalPreviewInner({
  detail,
  theme,
  experiment,
  limitPreviewToFilters,
  tokenEditScope,
}: {
  detail: ItemDetail
  theme: 'light' | 'dark'
  experiment: ExperimentPreviewConfig | null
  limitPreviewToFilters: boolean
  tokenEditScope: ButtonPropertyPreviewScope | null
}) {
  const name = detail.name
  const variants = variantsFromDetail(detail)

  if (name === 'ButtonExperiment' && experiment?.kind === 'button') {
    const propertyScope = tokenEditScope?.kind === 'scoped' ? tokenEditScope : null
    return (
      <ButtonExperimentStrip
        detail={detail}
        theme={theme}
        criteria={experiment.criteria}
        labelText={experiment.labelText}
        limit={limitPreviewToFilters}
        propertyScope={propertyScope}
      />
    )
  }

  if (name === 'Button') {
    if (tokenEditScope?.kind === 'scoped') {
      return (
        <PropertyScopeButtonPreview
          theme={theme}
          labelText={experiment?.kind === 'button' ? experiment.labelText : 'Click me'}
          scope={tokenEditScope}
        />
      )
    }
    return (
      <section className="btn-preview-stage" data-theme={theme} aria-label={`Button preview (${theme})`}>
        <div className="accordion-preview-column-title">All variants</div>
        <ul className="btn-preview-variant-list">
          {variants.map((variant) => (
            <li className="btn-preview-variant-row" key={variant}>
              <span className="btn-preview-variant-name">{variantTitle(variant)}</span>
              <div className="btn-preview-variant-actions">
                <Button type="button" variant={variant} size="md" iconOnly={false}>
                  <Sparkles size={14} aria-hidden />
                  <span>Click me</span>
                  <Star size={14} aria-hidden />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      </section>
    )
  }

  if (name === 'AccordionExperiment' && experiment?.kind === 'accordion') {
    const c = experiment.criteria
    return (
      <section className="btn-preview-stage" data-theme={theme} aria-label={`Accordion experiment preview (${theme})`}>
        <div className="accordion-exp-strip-wrap">
          <AccordionExperimentPreviewStage criteria={c} limit={limitPreviewToFilters} />
        </div>
      </section>
    )
  }

  if (name === 'Accordion') {
    return (
      <section className="btn-preview-stage" data-theme={theme} aria-label={`Accordion preview (${theme})`}>
        <div className="accordion-preview-columns">
          <div>
            <div className="accordion-preview-column-title">Outlined</div>
            <Accordion items={ACC_OUTLINED} filled={false} defaultOpen="a" />
          </div>
        </div>
      </section>
    )
  }

  if (name === 'Radio') {
    const gn = 'token-preview-radio'
    return (
      <section className="btn-preview-stage" data-theme={theme} aria-label={`Radio preview (${theme})`}>
        <div className="radio-preview-columns">
          <div className="radio-preview-group-vertical">
            <Radio checked={false} onChange={() => {}} label="Unselected" name={`${gn}-1`} value="u" />
            <Radio checked onChange={() => {}} label="Selected" name={`${gn}-2`} value="s" />
            <Radio checked={false} onChange={() => {}} label="Disabled" name={`${gn}-3`} value="d" disabled />
          </div>
        </div>
      </section>
    )
  }

  if (name === 'Checkbox') {
    return (
      <section className="btn-preview-stage" data-theme={theme} aria-label={`Checkbox preview (${theme})`}>
        <div className="checkbox-preview-columns">
          <div className="checkbox-preview-group-vertical">
            <Checkbox checked={false} onChange={() => {}} label="Unchecked" />
            <Checkbox checked onChange={() => {}} label="Checked" />
            <Checkbox checked={false} onChange={() => {}} label="Disabled" disabled />
          </div>
        </div>
      </section>
    )
  }

  if (name === 'Switch') {
    return (
      <section className="btn-preview-stage" data-theme={theme} aria-label={`Switch preview (${theme})`}>
        <div className="switch-preview-stack">
          <Switch on={false} onChange={() => {}} label="Off" />
          <Switch on onChange={() => {}} label="On" />
          <Switch on={false} onChange={() => {}} disabled label="Disabled" />
        </div>
      </section>
    )
  }

  if (name === 'Field') {
    return (
      <section className="btn-preview-stage" data-theme={theme} aria-label={`Field preview (${theme})`}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
          <Field label="Display name" description="Shown next to your avatar." placeholder="Jordan Lee" size="md" />
          <Field label="Username" required defaultValue="admin" error="That username is taken." size="md" />
        </div>
      </section>
    )
  }

  if (name === 'Modal') {
    return <ModalDemoBody theme={theme} />
  }

  if (name === 'Menu') {
    return (
      <section className="btn-preview-stage" data-theme={theme} aria-label={`Menu preview (${theme})`}>
        <div className="accordion-preview-column-title">Popover</div>
        <Menu sections={MENU_DEMO} grouping searchBar={false} actionBar onSelect={() => {}} />
      </section>
    )
  }

  if (name === 'MetricCard') {
    const size: MetricCardSize = 'default'
    const state: MetricCardVisualState = 'default'
    return (
      <section className="btn-preview-stage" data-theme={theme} aria-label={`Metric card preview (${theme})`}>
        <MetricCard
          title="Net revenue"
          value="$182,455"
          size={size}
          state={state}
          chartType="line"
          chart={LINE_CHART}
          hasTrend
          trendDirection="up"
          trendSentiment="positive"
          trendValue="12.4%"
          headerAction="chevron"
          expanded={false}
        />
      </section>
    )
  }

  return (
    <section className="btn-preview-stage" data-theme={theme} aria-label="Preview">
      <p className="subsection-desc" style={{ margin: 0 }}>
        Overrides apply to the {name} studio surface. Open the component WYSIWYG tab for the full matrix.
      </p>
    </section>
  )
}

export type ExperimentPreviewConfig =
  | { kind: 'button'; criteria: ButtonExperimentTokenCriteria; labelText: string }
  | { kind: 'accordion'; criteria: AccordionExperimentTokenCriteria }

export function experimentPreviewFilterCheckboxLabel(e: ExperimentPreviewConfig): string {
  if (e.kind === 'accordion') return 'Theme, Style, Leading icon, State'
  return 'Token type, Size, State, label, icons'
}

export type TokenPropertyEditPreviewContext = {
  sectionTitle: string
  property: string
} | null

/** Live studio preview for draft markdown (used in the edit side panel and optional modal). */
export function TokenPropertyLivePreview({
  detail,
  previewMd,
  previewSurfaceTheme,
  experimentPreview,
  limitPreviewToFilters,
  editPreview = null,
  className,
  containerStyle,
  innerPadding = true,
  borderless = false,
}: {
  detail: ItemDetail
  previewMd: string
  previewSurfaceTheme: 'light' | 'dark'
  experimentPreview: ExperimentPreviewConfig | null
  limitPreviewToFilters: boolean
  /** When set (e.g. token edit panel), narrows the button matrix to what the row actually affects. */
  editPreview?: TokenPropertyEditPreviewContext
  className?: string
  containerStyle?: CSSProperties
  innerPadding?: boolean
  /** No outline ring (e.g. side panel preview sits inside an already framed region). */
  borderless?: boolean
}) {
  const css = useMemo(
    () => buildComponentPreviewOverrideCss(detail.name, previewMd),
    [detail.name, previewMd],
  )
  const tokenEditScope = useMemo((): ButtonPropertyPreviewScope | null => {
    if (!editPreview) return null
    if (detail.name !== 'Button' && detail.name !== 'ButtonExperiment') return null
    const variants = variantsFromDetail(detail)
    let scope = inferButtonPropertyPreviewScope(variants, editPreview.sectionTitle, editPreview.property)
    if (
      (detail.name === 'ButtonExperiment' || detail.name === 'Button') &&
      experimentPreview?.kind === 'button' &&
      limitPreviewToFilters
    ) {
      scope = intersectButtonPreviewScopeWithExperiment(scope, variants, experimentPreview.criteria)
    }
    return scope
  }, [detail, editPreview, experimentPreview, limitPreviewToFilters])
  const shell = previewShellClass(detail.name)
  return (
    <div
      className={[shell, className, borderless ? 'token-property-live-preview--borderless' : '']
        .filter(Boolean)
        .join(' ')}
      data-theme={previewSurfaceTheme}
      style={{
        overflow: 'auto',
        background: 'var(--surface-base)',
        ...containerStyle,
        ...(borderless
          ? {
              borderRadius: 0,
              border: 'none',
              outline: 'none',
              boxShadow: 'none',
              WebkitTapHighlightColor: 'transparent' as const,
            }
          : {
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--outline-most-subdue)',
            }),
      }}
    >
      {css ? (
        <style data-dsm-token-row-preview dangerouslySetInnerHTML={{ __html: css }} />
      ) : null}
      <div style={innerPadding ? { padding: 'var(--space-lg)' } : undefined}>
        <ModalPreviewInner
          detail={detail}
          theme={previewSurfaceTheme}
          experiment={experimentPreview}
          limitPreviewToFilters={limitPreviewToFilters}
          tokenEditScope={tokenEditScope}
        />
      </div>
    </div>
  )
}

export function TokenPropertyPreviewModal({
  open,
  onClose,
  detail,
  previewMd,
  previewSurfaceTheme,
  experimentPreview,
  limitPreviewToFilters,
  onLimitPreviewToFiltersChange,
  valid,
  dirty,
  onSave,
}: {
  open: boolean
  onClose: () => void
  detail: ItemDetail
  /** Markdown with draft row applied (token tables re-serialized). */
  previewMd: string
  previewSurfaceTheme: 'light' | 'dark'
  experimentPreview: ExperimentPreviewConfig | null
  limitPreviewToFilters: boolean
  onLimitPreviewToFiltersChange: (v: boolean) => void
  valid: boolean
  dirty: boolean
  onSave: () => boolean | Promise<boolean>
}) {
  if (!open) return null

  return (
    <div
      className="confirm-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="token-prop-preview-title"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="confirm-dialog" style={{ maxWidth: '52rem', width: 'min(96vw, 52rem)' }}>
        <div className="confirm-header" style={{ gridTemplateColumns: '1fr auto' }}>
          <h2 id="token-prop-preview-title" className="confirm-title">
            Preview token change
          </h2>
          <button type="button" className="confirm-close" onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>
        <div className="confirm-body">
          <p className="subsection-desc" style={{ marginTop: 0 }}>
            Below is how the studio surface looks if you save this row. Cancel keeps you in the editor without
            writing to markdown.
          </p>
          {experimentPreview ? (
            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-sm)',
                marginBottom: 'var(--space-md)',
                cursor: 'pointer',
                fontSize: 'var(--type-caption-size, 0.8125rem)',
              }}
            >
              <input
                type="checkbox"
                checked={limitPreviewToFilters}
                onChange={(e) => onLimitPreviewToFiltersChange(e.target.checked)}
              />
              Limit preview to current experiment filters ({experimentPreviewFilterCheckboxLabel(experimentPreview)})
            </label>
          ) : null}
          <TokenPropertyLivePreview
            detail={detail}
            previewMd={previewMd}
            previewSurfaceTheme={previewSurfaceTheme}
            experimentPreview={experimentPreview}
            limitPreviewToFilters={limitPreviewToFilters}
            containerStyle={{ maxHeight: 'min(55vh, 28rem)' }}
          />
        </div>
        <div className="confirm-footer">
          <button type="button" className="btn btn-md btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-md btn-primary"
            disabled={!valid || !dirty}
            onClick={() => {
              void (async () => {
                const ok = await Promise.resolve(onSave())
                if (ok) onClose()
              })()
            }}
          >
            Save
          </button>
        </div>
      </div>
    </div>
  )
}
