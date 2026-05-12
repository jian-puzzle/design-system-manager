import { Accordion } from '@ds/Accordion/Accordion'
import type { AccordionExperimentTokenCriteria } from '../../lib/accordionExperimentTokenRelevance'
import { TOKEN_CRITERIA_ALL } from '../../lib/buttonExperimentTokenRelevance'

export const ACCORDION_EXPERIMENT_FIGMA_BODY =
  'Answer the frequently asked question in a simple sentence, a longish paragraph, or even in a list.'

const ALL = TOKEN_CRITERIA_ALL

export type AccordionExperimentSlot = {
  key: string
  style: 'filled' | 'outlined'
  expanded: boolean
  leadingIcon: boolean
}

function buildAllSlots(): AccordionExperimentSlot[] {
  const styles = ['filled', 'outlined'] as const
  const slots: AccordionExperimentSlot[] = []
  for (const style of styles) {
    for (const leadingIcon of [true, false]) {
      for (const expanded of [true, false]) {
        slots.push({
          key: `${style}-${String(leadingIcon)}-${String(expanded)}`,
          style,
          leadingIcon,
          expanded,
        })
      }
    }
  }
  return slots
}

export function filterAccordionExperimentSlots(
  c: AccordionExperimentTokenCriteria,
  slots: AccordionExperimentSlot[] = buildAllSlots(),
): AccordionExperimentSlot[] {
  return slots.filter((s) => {
    if (c.styleFilter !== ALL) {
      if (c.styleFilter === 'filled' && s.style !== 'filled') return false
      if (c.styleFilter === 'outlined' && s.style !== 'outlined') return false
    }
    if (c.leadingIconFilter !== ALL && s.leadingIcon !== (c.leadingIconFilter === 'true')) return false
    if (c.stateFilter !== ALL && s.expanded !== (c.stateFilter === 'open')) return false
    return true
  })
}

function slotCaption(s: AccordionExperimentSlot): string {
  return [
    s.style === 'filled' ? 'Filled' : 'Outlined',
    s.expanded ? 'Open' : 'Closed',
    s.leadingIcon ? 'Leading on' : 'Leading off',
  ].join(' · ')
}

function MiniAccordion({ slot }: { slot: AccordionExperimentSlot }) {
  const id = 'demo'
  return (
    <Accordion
      items={[{ id, title: 'Title', body: ACCORDION_EXPERIMENT_FIGMA_BODY }]}
      filled={slot.style === 'filled'}
      filledTone="default"
      colors="transparent"
      defaultOpen={slot.expanded ? id : null}
      showLeadingIcon={slot.leadingIcon}
      showChevron
    />
  )
}

/** Preview grid: style (filled | outlined) × leading icon × state — [Figma 11553:13670, 11556:576](https://www.figma.com/design/iCdbLR4BUS0OI4fPD5kbTh/Jigsaw-2--Official-?node-id=11553-13670&m=dev). */
export function AccordionExperimentPreviewStage({
  criteria,
  limit,
}: {
  criteria: AccordionExperimentTokenCriteria
  limit: boolean
}) {
  const slots = limit ? filterAccordionExperimentSlots(criteria) : buildAllSlots()
  const multi = slots.length > 1

  return (
    <div className={multi ? 'accordion-exp-figma-matrix' : 'accordion-exp-figma-matrix accordion-exp-figma-matrix--single'}>
      <div className="accordion-exp-filtered-grid" role="list">
        {slots.map((s) => (
          <div className="accordion-exp-cell" key={s.key} role="listitem">
            {multi ? <div className="accordion-exp-cell-caption">{slotCaption(s)}</div> : null}
            <MiniAccordion slot={s} />
          </div>
        ))}
      </div>
    </div>
  )
}
