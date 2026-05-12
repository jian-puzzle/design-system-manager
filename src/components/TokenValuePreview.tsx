import {
  augmentRemWithPx,
  classifyResolvedValue,
  resolveCssVariableComputed,
  type ResolvedTokenKind,
} from '../lib/resolveCssVar'

function normalizeVar(token: string): string {
  const t = token.trim()
  if (!t) return ''
  return t.startsWith('--') ? t : `--${t}`
}

interface Props {
  /** CSS custom property name, e.g. `--accent-positive-base` */
  token: string
  /** Smaller swatch / bar for dense rows (e.g. dropdown). */
  compact?: boolean
  /** Dense row layout for token tables (swatch / bar / dot only; value stays in `title`). */
  inlineDetail?: boolean
  className?: string
  /** When this increments (e.g. document `data-theme` changed), recomputes from `:root`. */
  refreshTick?: number
}

export function TokenValuePreview({
  token,
  compact,
  inlineDetail,
  className = '',
  refreshTick = 0,
}: Props) {
  void refreshTick
  const name = normalizeVar(token)
  const resolved = name ? resolveCssVariableComputed(name) : ''
  const kind: ResolvedTokenKind = name ? classifyResolvedValue(resolved) : 'other'
  const resolvedForLabel = kind === 'dimension' ? augmentRemWithPx(resolved) : resolved.trim()
  const title = resolved ? `${name}: ${resolvedForLabel}` : name || 'No token'
  const sw = compact ? 14 : inlineDetail ? 26 : 18

  if (!name) {
    return <span className={`token-value-preview token-value-preview--empty ${className}`.trim()} title="No token" />
  }

  if (kind === 'color') {
    return (
      <span
        className={`token-value-preview ${inlineDetail ? 'token-value-preview--inline' : ''} ${className}`.trim()}
        title={title}
      >
        <span
          className="token-value-preview-swatch"
          style={{
            width: sw,
            height: sw,
            background: resolved ? `var(${name})` : 'transparent',
          }}
          aria-hidden
        />
      </span>
    )
  }

  if (kind === 'dimension') {
    return (
      <span
        className={`token-value-preview token-value-preview--dim ${inlineDetail ? 'token-value-preview--inline' : ''} ${className}`.trim()}
        title={title}
      >
        <span className={'token-value-preview-bar-wrap' + (inlineDetail ? ' token-value-preview-bar-wrap--inline' : '')} aria-hidden>
          <span className="token-value-preview-bar" style={{ height: `var(${name})` }} />
        </span>
      </span>
    )
  }

  if (kind === 'number') {
    const w = Number(resolved)
    const fw = Number.isFinite(w) ? w : 400
    return (
      <span
        className={`token-value-preview token-value-preview--num ${inlineDetail ? 'token-value-preview--inline' : ''} ${className}`.trim()}
        title={title}
      >
        <span className="token-value-preview-num" style={{ fontWeight: fw }}>
          Aa
        </span>
      </span>
    )
  }

  return (
    <span
      className={`token-value-preview token-value-preview--misc ${inlineDetail ? 'token-value-preview--inline' : ''} ${className}`.trim()}
      title={title}
    >
      <span className="token-value-preview-misc-dot" aria-hidden />
    </span>
  )
}
