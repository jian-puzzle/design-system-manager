import type { ReactNode } from 'react'
import type { ItemDetail } from './types'

/** Default demo props for WYSIWYG: first `variants.examples` row, else matrix defaults. */
export function getDefaultComponentPreview(detail: ItemDetail): {
  props: Record<string, unknown>
  children?: ReactNode
} {
  const firstEx = detail.variants?.examples?.[0]
  if (firstEx?.props && typeof firstEx.props === 'object' && !Array.isArray(firstEx.props)) {
    return {
      props: augmentPropsForPreview(detail.name, firstEx.props as Record<string, unknown>),
      children: firstEx.children as ReactNode | undefined,
    }
  }
  const matrix = detail.variants?.matrix ?? {}
  const merged: Record<string, unknown> = { ...(detail.variants?.defaultProps ?? {}) }
  for (const key of Object.keys(matrix)) {
    const opts = (matrix as Record<string, unknown[]>)[key]
    if (Array.isArray(opts) && opts.length > 0 && merged[key] === undefined) {
      merged[key] = opts[0]
    }
  }
  const base = { props: merged }
  return { ...base, props: augmentPropsForPreview(detail.name, base.props) }
}

/** Avoid runtime errors when variants.json has no examples yet. */
export function augmentPropsForPreview(name: string, props: Record<string, unknown>): Record<string, unknown> {
  const p = { ...props }
  if (name === 'Toolbar' && !Array.isArray(p.rows)) {
    p.rows = [{ left: 'Toolbar', right: null }]
  }
  if (name === 'Menu' && !Array.isArray(p.sections)) {
    p.sections = [{ items: [{ id: 'demo', label: 'Menu item' }] }]
  }
  if (name === 'MetricCard' && p.trend && typeof p.trend === 'object' && p.hasTrend !== true) {
    const tr = p.trend as { direction?: string; label?: string }
    p.hasTrend = true
    p.trendDirection = tr.direction === 'down' ? 'down' : 'up'
    p.trendValue = String(tr.label ?? '')
    // Preserve legacy mapping: upward arrow used “positive” styling; downward used “negative” styling.
    p.trendSentiment = tr.direction === 'down' ? 'negative' : 'positive'
    delete p.trend
  }
  if (name === 'MetricCard' && !Array.isArray(p.chart)) {
    p.chart = [3, 4, 3, 5, 6, 5, 7, 6, 8, 9, 8, 10]
  }
  return p
}

export function getMatrixInitialPicked(variants: ItemDetail['variants']): Record<string, unknown> {
  const matrix = variants?.matrix ?? {}
  const keys = Object.keys(matrix)
  const init: Record<string, unknown> = { ...(variants?.defaultProps ?? {}) }
  for (const k of keys) {
    if (init[k] === undefined) init[k] = matrix[k]?.[0]
  }
  return init
}
