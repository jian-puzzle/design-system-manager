import type { ButtonVariant } from '@ds/Button/Button'

export const TOKEN_CRITERIA_ALL = 'all' as const

export type ButtonExperimentBoolFilter = typeof TOKEN_CRITERIA_ALL | 'true' | 'false'

export type ButtonExperimentSizeFilter =
  | typeof TOKEN_CRITERIA_ALL
  | 'lg'
  | 'md'
  | 'sm'
  | 'xs'

export type ButtonExperimentPreviewState =
  | typeof TOKEN_CRITERIA_ALL
  | 'default'
  | 'disabled'
  | 'focused'
  | 'hover'
  | 'loading'
  | 'pressed'

/** Mirrors preview filter state used to narrow token property rows. */
export type ButtonExperimentTokenCriteria = {
  typeFilter: typeof TOKEN_CRITERIA_ALL | ButtonVariant
  sizeFilter: ButtonExperimentSizeFilter
  stateFilter: ButtonExperimentPreviewState
  hasLabelFilter: ButtonExperimentBoolFilter
  hasLeftFilter: ButtonExperimentBoolFilter
  hasRightFilter: ButtonExperimentBoolFilter
}

/** Baseline when the token table is not nested under the live experiment preview (filters default to “all”). */
export const DEFAULT_BUTTON_EXPERIMENT_TOKEN_CRITERIA: ButtonExperimentTokenCriteria = {
  typeFilter: TOKEN_CRITERIA_ALL,
  sizeFilter: TOKEN_CRITERIA_ALL,
  stateFilter: TOKEN_CRITERIA_ALL,
  hasLabelFilter: 'true',
  hasLeftFilter: 'true',
  hasRightFilter: 'true',
}

type SectionKind =
  | 'type'
  | 'size'
  | 'state'
  | 'label'
  | 'leftIcon'
  | 'rightIcon'
  | 'base'
  | 'other'

function classifySection(sectionTitle: string): SectionKind {
  const t = sectionTitle.trim().toLowerCase()
  if (t === 'type' || t.startsWith('type ')) return 'type'
  if (t === 'size' || t.startsWith('size ')) return 'size'
  if (t === 'state' || t.startsWith('state ')) return 'state'
  if (t === 'label' || t.startsWith('label ')) return 'label'
  if (t === 'left icon' || t.startsWith('left icon')) return 'leftIcon'
  if (t === 'right icon' || t.startsWith('right icon')) return 'rightIcon'
  if (t.includes('base layout')) return 'base'
  return 'other'
}

function variantMatchesProperty(typeFilter: typeof TOKEN_CRITERIA_ALL | ButtonVariant, property: string): boolean {
  if (typeFilter === TOKEN_CRITERIA_ALL) return true
  const p = property.trim()
  if (typeFilter === 'destructive-secondary') {
    return /^Destructive secondary\b/i.test(p)
  }
  if (typeFilter === 'destructive') {
    return /^Destructive\b/i.test(p) && !/^Destructive secondary\b/i.test(p)
  }
  const re: Record<Exclude<ButtonVariant, 'destructive' | 'destructive-secondary'>, RegExp> = {
    primary: /^Primary\b/i,
    secondary: /^Secondary\b/i,
    tertiary: /^Tertiary\b/i,
    special: /^Special\b/i,
    monetize: /^Monetize\b/i,
  }
  return re[typeFilter as keyof typeof re].test(p)
}

function expandStates(stateFilter: ButtonExperimentPreviewState): ButtonExperimentPreviewState[] {
  if (stateFilter === TOKEN_CRITERIA_ALL) {
    return ['default', 'disabled', 'focused', 'hover', 'loading', 'pressed']
  }
  return [stateFilter]
}

/** Whether a **State** table row applies to at least one selected preview state. */
function stateRowMatchesPreviewStates(property: string, stateFilter: ButtonExperimentPreviewState): boolean {
  const p = property.toLowerCase()
  const states = expandStates(stateFilter)
  return states.some((st) => {
    if (st === 'default') return false
    if (st === 'disabled') return p.includes('disabled')
    if (st === 'hover') return p.includes('hover')
    if (st === 'pressed') return p.includes('pressed')
    if (st === 'focused') return p.includes('focus')
    if (st === 'loading') return false
    return false
  })
}

function sizeRowMatches(sizeFilter: ButtonExperimentSizeFilter, property: string): boolean {
  if (sizeFilter === TOKEN_CRITERIA_ALL) return true
  const eff = sizeFilter === 'xs' ? 'sm' : sizeFilter
  const p = property.toLowerCase()
  if (eff === 'lg') {
    return (
      p.includes('large height') ||
      (p.includes('horizontal padding') && p.includes('lg')) ||
      p.includes('icon-only width (lg)')
    )
  }
  if (eff === 'md') {
    return (
      p.includes('default height') ||
      (p.includes('horizontal padding') && p.includes('sm') && p.includes('md')) ||
      p.includes('icon-only width (md)')
    )
  }
  if (eff === 'sm') {
    return (
      p.includes('small height') ||
      (p.includes('horizontal padding') && p.includes('sm')) ||
      p.includes('icon-only width (sm)')
    )
  }
  return true
}

function baseRowMatches(property: string, c: ButtonExperimentTokenCriteria): boolean {
  const p = property.toLowerCase()
  if (p.includes('icon size')) {
    return c.hasLeftFilter !== 'false' || c.hasRightFilter !== 'false'
  }
  return true
}

/**
 * Heuristic: token rows from Button (experiment) markdown that plausibly affect the
 * rendered control under the current preview filters. Unknown sections keep all rows.
 */
export function isButtonExperimentTokenRowRelevant(
  sectionTitle: string,
  property: string,
  criteria: ButtonExperimentTokenCriteria,
): boolean {
  const kind = classifySection(sectionTitle)
  const prop = property.trim()

  switch (kind) {
    case 'type':
      return variantMatchesProperty(criteria.typeFilter, prop)
    case 'size':
      return sizeRowMatches(criteria.sizeFilter, prop)
    case 'state': {
      if (!variantMatchesProperty(criteria.typeFilter, prop)) return false
      return stateRowMatchesPreviewStates(prop, criteria.stateFilter)
    }
    case 'label':
      return criteria.hasLabelFilter !== 'false'
    case 'leftIcon':
      return criteria.hasLeftFilter !== 'false'
    case 'rightIcon':
      return criteria.hasRightFilter !== 'false'
    case 'base':
      return baseRowMatches(prop, criteria)
    default:
      return true
  }
}
