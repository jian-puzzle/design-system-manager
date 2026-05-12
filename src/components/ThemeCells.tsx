import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { rgbStringToHex } from '../lib/colorFormat'
import { isValidThemeMapping, mappingOrphans } from '../lib/themeTokens'

export function ThemeMappingCell({
  semanticToken,
  mapping,
  surfaceMode,
  primitives,
}: {
  semanticToken: string
  mapping: string
  surfaceMode: 'light' | 'dark'
  primitives: Set<string> | null
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const [hex, setHex] = useState('')
  const invalid = !isValidThemeMapping(mapping)
  const issues =
    !invalid && primitives ? mappingOrphans(mapping, primitives) : []

  useEffect(() => {
    if (!ref.current) return
    const node = ref.current
    const update = () => {
      const computed = getComputedStyle(node).backgroundColor
      setHex(rgbStringToHex(computed))
    }
    update()
    const raf = requestAnimationFrame(update)
    const observer = new MutationObserver(update)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['style', 'data-theme'],
    })
    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
    }
  }, [semanticToken, mapping, surfaceMode])

  const surfaceClass =
    surfaceMode === 'light' ? 'theme-dual-surface-light' : 'theme-dual-surface-dark'

  const style: CSSProperties | undefined =
    isValidThemeMapping(mapping) && semanticToken.startsWith('--')
      ? ({ [semanticToken]: mapping } as CSSProperties)
      : undefined

  return (
    <div className={`theme-dual-cell ${surfaceClass}`} style={style}>
      <div className="theme-dual-mapping-row">
        <code className="theme-dual-mapping-code">{mapping || '—'}</code>
        {(invalid || issues.length > 0) && (
          <span
            className="theme-orphan-badge"
            title={
              invalid
                ? 'Use a single reference like var(--green-500) from the Colors page.'
                : `Missing on Colors page: ${issues.filter((x) => x !== 'invalid').join(', ') || 'primitive'}`
            }
          >
            !
          </span>
        )}
      </div>
      <div className="theme-dual-swatch-row">
        <span
          ref={ref}
          className="theme-dual-chip"
          style={
            isValidThemeMapping(mapping)
              ? { background: `var(${semanticToken})` }
              : { background: 'transparent' }
          }
          aria-hidden
        />
        <code className="theme-dual-hex">{hex || '—'}</code>
      </div>
    </div>
  )
}
