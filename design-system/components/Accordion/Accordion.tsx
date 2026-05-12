import React, { useState } from 'react'
import { Sparkles } from 'lucide-react'

export interface AccordionItem {
  id: string
  title: React.ReactNode
  body: React.ReactNode
  /** Per-row override of the root `showLeadingIcon` flag (Figma leading sparkle). */
  showLeadingIcon?: boolean
}

export type AccordionColors = 'white' | 'transparent'
export type AccordionLevel = 'widget' | 'page'
export type AccordionFilledTone = 'default' | 'subdued'

export interface AccordionProps {
  items: AccordionItem[]
  filled?: boolean
  /** When `filled`, second background band in the Figma matrix (darker shell). */
  filledTone?: AccordionFilledTone
  /** Item id to keep expanded initially; `null` starts with every panel collapsed. */
  defaultOpen?: string | null
  /** Show the trailing chevron in the trigger (default true). */
  showChevron?: boolean
  /** Optional leading sparkle before the title (default false; experiment matrix sets true). */
  showLeadingIcon?: boolean
  /** Figma **Colors**: white panel vs transparent / outlined. */
  colors?: AccordionColors
  /** Figma **Level**: widget = separate cards / filled shell; page section = flat list with hairline dividers. */
  level?: AccordionLevel
  className?: string
}

export function Accordion({
  items,
  filled,
  filledTone = 'default',
  defaultOpen,
  showChevron = true,
  showLeadingIcon = false,
  colors,
  level,
  className,
}: AccordionProps) {
  const [open, setOpen] = useState<string | null>(
    defaultOpen === undefined ? (items[0]?.id ?? null) : defaultOpen,
  )
  const rootClass = [
    'accordion',
    filled ? 'accordion--unified-filled' : '',
    filled && filledTone === 'subdued' ? 'accordion--filled-tone-subdued' : '',
    level === 'page' ? 'accordion--layout-page' : '',
    colors ? `accordion--colors-${colors}` : '',
    level === 'page' ? 'accordion--level-page' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ')
  return (
    <div className={rootClass}>
      {items.map((it) => {
        const lead = it.showLeadingIcon ?? showLeadingIcon
        const isPage = level === 'page'
        return (
        <div
          key={it.id}
          className={'accordion-item' + (open === it.id ? ' open' : '') + (filled ? ' filled' : '')}
        >
          <button
            type="button"
            className="accordion-trigger"
            onClick={() => setOpen(open === it.id ? null : it.id)}
            aria-expanded={open === it.id}
          >
            {isPage ? (
              <span className="accordion-trigger-leading accordion-trigger-leading--page">
                {lead ? (
                  <Sparkles size={16} aria-hidden className="accordion-trigger-icon" />
                ) : (
                  <span className="accordion-trigger-icon-slot" aria-hidden />
                )}
              </span>
            ) : lead ? (
              <Sparkles size={16} aria-hidden className="accordion-trigger-icon" />
            ) : null}
            <span className="accordion-trigger-label">{it.title}</span>
            {showChevron ? (
              <svg
                className="chev"
                width="14"
                height="14"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 6l4 4 4-4" />
              </svg>
            ) : null}
          </button>
          <div className="accordion-body">{it.body}</div>
        </div>
        )
      })}
    </div>
  )
}
