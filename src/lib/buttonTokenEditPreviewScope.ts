import type { ButtonVariant } from '@ds/Button/Button'
import {
  TOKEN_CRITERIA_ALL,
  type ButtonExperimentBoolFilter,
  type ButtonExperimentPreviewState,
  type ButtonExperimentSizeFilter,
  type ButtonExperimentTokenCriteria,
} from './buttonExperimentTokenRelevance'

export type EditPreviewState = 'default' | 'disabled' | 'focused' | 'hover' | 'loading' | 'pressed'
export type EditPreviewSize = 'lg' | 'md' | 'sm' | 'xs'

const VARIANT_ORDER: ButtonVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'special',
  'monetize',
  'destructive',
  'destructive-secondary',
]

function normSection(s: string): string {
  return s.trim().toLowerCase()
}

function normProp(s: string): string {
  return s.trim().toLowerCase().replace(/\s+/g, ' ')
}

export type ButtonPropertyPreviewScope =
  | { kind: 'full' }
  | {
      kind: 'scoped'
      variants: ButtonVariant[]
      states: EditPreviewState[]
      sizes: EditPreviewSize[]
      /** Slot flags for preview buttons (refined by experiment filters when limiting). */
      leaf: { hl: boolean; hiL: boolean; hiR: boolean }
    }

function allSizes(): EditPreviewSize[] {
  return ['lg', 'md', 'sm', 'xs']
}

function allVariants(detailVariants: ButtonVariant[]): ButtonVariant[] {
  return detailVariants.length ? detailVariants : VARIANT_ORDER
}

/**
 * Maps the Property | Type | Token row being edited to the smallest meaningful
 * button matrix (variant × state × size) for studio preview, aligned with
 * `mergeButtonPreviewOverridesFromMd` in previewMdOverrides.ts.
 */
export function inferButtonPropertyPreviewScope(
  detailVariants: ButtonVariant[],
  sectionTitle: string,
  property: string,
): ButtonPropertyPreviewScope {
  const sec = normSection(sectionTitle)
  const prop = normProp(property)
  const dv = allVariants(detailVariants)

  const scoped = (
    variants: ButtonVariant[],
    states: EditPreviewState[],
    sizes: EditPreviewSize[],
    leaf: { hl: boolean; hiL: boolean; hiR: boolean },
  ): ButtonPropertyPreviewScope => ({
    kind: 'scoped',
    variants: variants.filter((v) => dv.includes(v)),
    states,
    sizes,
    leaf,
  })

  const defaultLeaf = { hl: true, hiL: true, hiR: true }

  if (sec === 'type' || sec.endsWith(' type') || sec === 'default fills & labels') {
    if (prop === 'primary fill' || prop === 'primary label') return scoped(['primary'], ['default'], allSizes(), defaultLeaf)
    if (prop === 'special fill') return scoped(['special'], ['default'], allSizes(), defaultLeaf)
    if (prop === 'monetize fill') return scoped(['monetize'], ['default'], allSizes(), defaultLeaf)
    if (prop === 'destructive fill') return scoped(['destructive'], ['default'], allSizes(), defaultLeaf)
    if (
      prop === 'secondary surface' ||
      prop === 'secondary label' ||
      prop === 'secondary outline' ||
      prop === 'secondary border'
    )
      return scoped(['secondary'], ['default'], allSizes(), defaultLeaf)
    if (prop === 'tertiary label') return scoped(['tertiary'], ['default'], allSizes(), defaultLeaf)
    if (
      prop === 'destructive secondary surface' ||
      prop === 'destructive secondary label' ||
      prop === 'destructive secondary outline' ||
      prop === 'destructive secondary border'
    )
      return scoped(['destructive-secondary'], ['default'], allSizes(), defaultLeaf)
    if (prop === 'disabled background' || prop === 'disabled label')
      return scoped(dv, ['disabled'], allSizes(), defaultLeaf)
  }

  if (sec === 'size' || sec.endsWith(' size') || sec === 'heights & padding') {
    if (prop === 'small height') return scoped(dv, ['default'], ['sm', 'xs'], defaultLeaf)
    if (prop === 'default height') return scoped(dv, ['default'], ['md'], defaultLeaf)
    if (prop === 'large height') return scoped(dv, ['default'], ['lg'], defaultLeaf)
    if (prop === 'horizontal padding (sm, md)') return scoped(dv, ['default'], ['sm', 'md', 'xs'], defaultLeaf)
    if (prop === 'horizontal padding (lg)') return scoped(dv, ['default'], ['lg'], defaultLeaf)
    if (prop === 'icon-only width (sm)') return scoped(dv, ['default'], ['sm', 'xs'], defaultLeaf)
    if (prop === 'icon-only width (md)') return scoped(dv, ['default'], ['md'], defaultLeaf)
    if (prop === 'icon-only width (lg)') return scoped(dv, ['default'], ['lg'], defaultLeaf)
  }

  if (sec === 'state' || sec.endsWith(' state')) {
    if (prop === 'disabled background' || prop === 'disabled label') return scoped(dv, ['disabled'], allSizes(), defaultLeaf)

    const row = (variant: ButtonVariant, st: EditPreviewState) => scoped([variant], [st], allSizes(), defaultLeaf)

    if (prop === 'primary hover background') return row('primary', 'hover')
    if (prop === 'primary pressed background') return row('primary', 'pressed')
    if (prop === 'primary focus ring') return row('primary', 'focused')
    if (prop === 'special hover background') return row('special', 'hover')
    if (prop === 'special pressed background') return row('special', 'pressed')
    if (prop === 'special focus ring') return row('special', 'focused')
    if (prop === 'monetize hover background') return row('monetize', 'hover')
    if (prop === 'monetize pressed background') return row('monetize', 'pressed')
    if (prop === 'monetize focus ring') return row('monetize', 'focused')
    if (prop === 'secondary hover background') return row('secondary', 'hover')
    if (prop === 'secondary hover label') return row('secondary', 'hover')
    if (prop === 'secondary pressed background') return row('secondary', 'pressed')
    if (prop === 'secondary pressed label') return row('secondary', 'pressed')
    if (prop === 'secondary focus ring') return row('secondary', 'focused')
    if (prop === 'tertiary hover background') return row('tertiary', 'hover')
    if (prop === 'tertiary hover label') return row('tertiary', 'hover')
    if (prop === 'tertiary pressed background') return row('tertiary', 'pressed')
    if (prop === 'tertiary pressed label') return row('tertiary', 'pressed')
    if (prop === 'tertiary focus ring') return row('tertiary', 'focused')
    if (prop === 'destructive hover background') return row('destructive', 'hover')
    if (prop === 'destructive pressed background') return row('destructive', 'pressed')
    if (prop === 'destructive focus ring') return row('destructive', 'focused')
    if (prop === 'destructive secondary hover background') return row('destructive-secondary', 'hover')
    if (prop === 'destructive secondary pressed background') return row('destructive-secondary', 'pressed')
    if (prop === 'destructive secondary pressed label') return row('destructive-secondary', 'pressed')
    if (prop === 'destructive secondary focus ring') return row('destructive-secondary', 'focused')
  }

  if (sec === 'label' || sec.endsWith(' label')) {
    return scoped(dv, ['default'], allSizes(), { hl: true, hiL: true, hiR: true })
  }

  if (sec === 'left icon' || sec.startsWith('left icon')) {
    return scoped(dv, ['default'], allSizes(), { hl: true, hiL: true, hiR: false })
  }
  if (sec === 'right icon' || sec.startsWith('right icon')) {
    return scoped(dv, ['default'], allSizes(), { hl: true, hiL: false, hiR: true })
  }

  if (sec.includes('base layout') || sec === 'base chrome') {
    return scoped(dv, ['default'], allSizes(), defaultLeaf)
  }

  return { kind: 'full' }
}

function expandSizes(f: ButtonExperimentSizeFilter): EditPreviewSize[] {
  if (f === TOKEN_CRITERIA_ALL) return ['lg', 'md', 'sm', 'xs']
  return [f as EditPreviewSize]
}

function expandStates(f: ButtonExperimentPreviewState): EditPreviewState[] {
  if (f === TOKEN_CRITERIA_ALL) {
    return ['default', 'disabled', 'focused', 'hover', 'loading', 'pressed']
  }
  return [f as EditPreviewState]
}

function expandTypeFilter(variantsInDetail: ButtonVariant[], f: typeof TOKEN_CRITERIA_ALL | ButtonVariant): ButtonVariant[] {
  if (f === TOKEN_CRITERIA_ALL) return variantsInDetail
  return variantsInDetail.includes(f as ButtonVariant) ? [f as ButtonVariant] : []
}

function boolFromFilter(v: ButtonExperimentBoolFilter, defaultTrue: boolean): boolean {
  if (v === TOKEN_CRITERIA_ALL) return defaultTrue
  return v === 'true'
}

/** Intersect property scope with experiment filters when the limit checkbox is on. */
export function intersectButtonPreviewScopeWithExperiment(
  scope: ButtonPropertyPreviewScope,
  detailVariants: ButtonVariant[],
  criteria: ButtonExperimentTokenCriteria,
): ButtonPropertyPreviewScope {
  if (scope.kind === 'full') return scope

  const typePick = expandTypeFilter(detailVariants, criteria.typeFilter)
  const variants = scope.variants.filter((v) => typePick.includes(v))

  const sizePick = expandSizes(criteria.sizeFilter)
  const sizes = scope.sizes.filter((s) => sizePick.includes(s))

  const statePick = expandStates(criteria.stateFilter)
  const states = scope.states.filter((s) => statePick.includes(s))

  const leaf = {
    hl: boolFromFilter(criteria.hasLabelFilter, scope.leaf.hl),
    hiL: boolFromFilter(criteria.hasLeftFilter, scope.leaf.hiL),
    hiR: boolFromFilter(criteria.hasRightFilter, scope.leaf.hiR),
  }

  return { kind: 'scoped', variants, states, sizes, leaf }
}
