import type { ThemeFlatRow } from './themeTokens'

const STYLE_ID = 'dsm-theme-runtime-overrides'

/**
 * Injects (or updates) a stylesheet that mirrors `tokens.css` theme blocks using
 * values from `theme.json`, so edits in the Theme token page affect the app and
 * WYSIWYG previews without a full Vite reload.
 */
function safeThemeDeclValue(v: string): string {
  /* Newlines in token values break the injected rule list and can corrupt the whole stylesheet. */
  return v.replace(/[\n\r]+/g, ' ').trim()
}

export function applyThemeRuntime(rows: ThemeFlatRow[]): void {
  if (typeof document === 'undefined') return

  const existing = document.getElementById(STYLE_ID) as HTMLStyleElement | null
  if (!rows.length) {
    existing?.remove()
    window.dispatchEvent(new CustomEvent('dsm-css-vars-updated'))
    return
  }

  const safeRows = rows.filter(
    (r) =>
      r.token?.startsWith('--') &&
      typeof r.dark === 'string' &&
      typeof r.light === 'string' &&
      safeThemeDeclValue(r.dark) &&
      safeThemeDeclValue(r.light),
  )

  if (!safeRows.length) {
    existing?.remove()
    window.dispatchEvent(new CustomEvent('dsm-css-vars-updated'))
    return
  }

  const darkDecls = safeRows
    .map((r) => `  ${r.token}: ${safeThemeDeclValue(r.dark)};`)
    .join('\n')
  const lightDecls = safeRows
    .map((r) => `  ${r.token}: ${safeThemeDeclValue(r.light)};`)
    .join('\n')

  const css = `
:root,
html[data-theme="dark"],
[data-theme="dark"] {
${darkDecls}
}
html[data-theme="light"],
[data-theme="light"] {
${lightDecls}
}
`.trim()

  let el = existing
  if (!el) {
    el = document.createElement('style')
    el.id = STYLE_ID
    document.head.appendChild(el)
  }
  try {
    el.textContent = css
    window.dispatchEvent(new CustomEvent('dsm-css-vars-updated'))
  } catch (e) {
    console.error('applyThemeRuntime: failed to apply theme CSS', e)
    el.remove()
    window.dispatchEvent(new CustomEvent('dsm-css-vars-updated'))
  }
}
