import type { CSSProperties } from 'react'

const GAP = 6
const MARGIN = 8
const MAX_H_VH = 0.7
const MAX_H_REM = 28

/** Max panel height in px (matches CSS `min(70vh, 28rem)`). */
export function floatingPickerMaxHeightCap(): number {
  if (typeof window === 'undefined') return 448
  return Math.min(window.innerHeight * MAX_H_VH, MAX_H_REM * 16)
}

/**
 * Fixed positioning for portal listboxes: aligns panel to trigger, flips above when
 * there is not enough room below, and caps height to the available viewport slice.
 */
export function computeFloatingPickerPanelStyle(args: {
  trigger: DOMRect
  /** Requested width (usually trigger width). */
  panelWidth: number
  /** Measured scroll height of the panel (or main scroll region). */
  contentHeight: number
  minPanelWidth?: number
  maxPanelWidth?: number
}): CSSProperties {
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1200
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800
  const r = args.trigger
  const minW = args.minPanelWidth ?? 260
  const maxW = args.maxPanelWidth ?? 440
  const w = Math.round(Math.min(Math.max(args.panelWidth, minW), maxW))
  let left = Math.round(r.left)
  if (left + w > vw - MARGIN) left = Math.max(MARGIN, Math.round(vw - w - MARGIN))

  const cap = floatingPickerMaxHeightCap()
  const desired = Math.min(Math.max(args.contentHeight, 1), cap)
  const spaceBelow = vh - r.bottom - GAP - MARGIN
  const spaceAbove = r.top - GAP - MARGIN
  const preferAbove = spaceBelow < Math.min(desired, 200) && spaceAbove > spaceBelow
  const maxH = Math.round(Math.max(120, preferAbove ? Math.min(cap, spaceAbove) : Math.min(cap, spaceBelow)))

  const base: CSSProperties = {
    position: 'fixed',
    left,
    width: w,
    zIndex: 10050,
    maxHeight: maxH,
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
  }

  if (preferAbove) {
    return { ...base, top: 'auto', bottom: Math.round(vh - r.top + GAP) }
  }
  return { ...base, top: Math.round(r.bottom + GAP), bottom: 'auto' }
}

/** Prevent page / ancestor scroll while a floating picker is open. */
export function lockBodyScroll(): () => void {
  const html = document.documentElement
  const body = document.body
  const prevHtml = html.style.overflow
  const prevBody = body.style.overflow
  const prevHtmlOs = html.style.overscrollBehavior
  const prevBodyOs = body.style.overscrollBehavior
  html.style.overflow = 'hidden'
  body.style.overflow = 'hidden'
  html.style.overscrollBehavior = 'none'
  body.style.overscrollBehavior = 'none'
  return () => {
    html.style.overflow = prevHtml
    body.style.overflow = prevBody
    html.style.overscrollBehavior = prevHtmlOs
    body.style.overscrollBehavior = prevBodyOs
  }
}
