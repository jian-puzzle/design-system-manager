import { TOKEN_CRITERIA_ALL } from './buttonExperimentTokenRelevance'

export type AccordionExperimentStyleFilter = typeof TOKEN_CRITERIA_ALL | 'filled' | 'outlined'
export type AccordionExperimentLeadingIconFilter = typeof TOKEN_CRITERIA_ALL | 'true' | 'false'
export type AccordionExperimentStateFilter = typeof TOKEN_CRITERIA_ALL | 'open' | 'closed'

/** Mirrors Accordion (experiment) preview filters (style × leading icon × state). Theme is the studio toggle only. */
export type AccordionExperimentTokenCriteria = {
  styleFilter: AccordionExperimentStyleFilter
  leadingIconFilter: AccordionExperimentLeadingIconFilter
  stateFilter: AccordionExperimentStateFilter
}

export const DEFAULT_ACCORDION_EXPERIMENT_TOKEN_CRITERIA: AccordionExperimentTokenCriteria = {
  styleFilter: TOKEN_CRITERIA_ALL,
  leadingIconFilter: TOKEN_CRITERIA_ALL,
  stateFilter: TOKEN_CRITERIA_ALL,
}

type AccSection =
  | 'style'
  | 'leadingicon'
  | 'state'
  | 'chevron'
  | 'container'
  | 'titlerow'
  | 'contentarea'
  | 'other'

function classifyAccordionSection(sectionTitle: string): AccSection {
  const t = sectionTitle.trim().toLowerCase()
  if (t === 'style' || t.startsWith('style ')) return 'style'
  if (t.includes('leading icon')) return 'leadingicon'
  if (t === 'state' || t.startsWith('state ') || t === 'expanded' || t.startsWith('expanded'))
    return 'state'
  if (t.includes('chevron') || t.includes('has icon')) return 'chevron'
  if (t === 'container') return 'container'
  if (t === 'title row') return 'titlerow'
  if (t === 'content area') return 'contentarea'
  return 'other'
}

function mentions(p: string, needles: string[]): boolean {
  return needles.some((n) => p.includes(n))
}

export function isAccordionExperimentTokenCriteria(x: unknown): x is AccordionExperimentTokenCriteria {
  if (!x || typeof x !== 'object') return false
  const o = x as Record<string, unknown>
  return (
    typeof o.styleFilter === 'string' &&
    typeof o.leadingIconFilter === 'string' &&
    typeof o.stateFilter === 'string' &&
    !('typeFilter' in o) &&
    !('filledToneFilter' in o) &&
    !('expandedFilter' in o)
  )
}

export function isAccordionExperimentTokenRowRelevant(
  sectionTitle: string,
  property: string,
  c: AccordionExperimentTokenCriteria,
): boolean {
  const kind = classifyAccordionSection(sectionTitle)
  const p = property.trim().toLowerCase()

  switch (kind) {
    case 'style': {
      if (c.styleFilter === TOKEN_CRITERIA_ALL) return true
      if (c.styleFilter === 'filled')
        return mentions(p, ['filled', 'shell', 'group', 'unified', 'tone', 'subdued', 'more-subdue', 'stroke', 'border'])
      return mentions(p, ['outlined', 'outline', 'border', 'transparent', 'card', 'row'])
    }
    case 'leadingicon': {
      if (c.leadingIconFilter === TOKEN_CRITERIA_ALL) return true
      if (c.leadingIconFilter === 'true')
        return mentions(p, ['leading', 'sparkle', 'icon', 'glyph'])
      return !mentions(p, ['sparkle', 'leading'])
    }
    case 'state': {
      if (c.stateFilter === TOKEN_CRITERIA_ALL) return true
      if (c.stateFilter === 'open')
        return mentions(p, ['open', 'expand', 'body', 'content', 'answer', 'chevron'])
      return mentions(p, ['closed', 'collaps', 'trigger', 'row'])
    }
    case 'chevron':
      return true
    default:
      return true
  }
}
