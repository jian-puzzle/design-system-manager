import { isLikelyCssVar, parseTokenPropertySections } from './componentTokenTable'
import { sliceMarkdownSection } from './scales'

function normProp(s: string): string {
  return s.trim().toLowerCase().replace(/\s+/g, ' ')
}

function toVarRef(token: string): string | null {
  const t = token.trim()
  if (!t) return null
  if (/^var\s*\(/i.test(t)) return t
  if (isLikelyCssVar(t)) return `var(${t})`
  return null
}

/** Merge CSS declarations per full selector (higher specificity than ds.css). */
function mergeRule(
  bucket: Map<string, Record<string, string>>,
  selector: string,
  prop: string,
  value: string,
) {
  const cur = bucket.get(selector) ?? {}
  cur[prop] = value
  bucket.set(selector, cur)
}

function emitCss(bucket: Map<string, Record<string, string>>): string {
  const parts: string[] = []
  for (const [sel, props] of bucket) {
    const body = Object.entries(props)
      .map(([k, v]) => `  ${k}: ${v};`)
      .join('\n')
    parts.push(`${sel} {\n${body}\n}`)
  }
  return parts.join('\n')
}

function eachRow(
  md: string,
  sectionNorm: string,
  fn: (propNorm: string, varRef: string) => void,
) {
  for (const sec of parseTokenPropertySections(md)) {
    if (normProp(sec.sectionTitle) !== sectionNorm) continue
    for (const row of sec.rows) {
      const v = toVarRef(row.token)
      if (!v) continue
      fn(normProp(row.property), v)
    }
  }
}

/** Shared Property|Type|Token → `.btn` preview CSS. `stageRoot` is e.g. `.btn-matrix-preview .btn-preview-stage`. */
export function mergeButtonPreviewOverridesFromMd(
  md: string,
  bucket: Map<string, Record<string, string>>,
  stageRoot: string,
): void {
  const BTN = stageRoot

  const applyBaseChrome = () => {
    eachRow(md, 'base chrome', handler)
    eachRow(md, 'base layout', handler)
    eachRow(md, 'label', handler)
    function handler(prop: string, v: string) {
      if (prop === 'row gap') mergeRule(bucket, `${BTN} .btn`, 'gap', v)
      else if (prop === 'corner radius') mergeRule(bucket, `${BTN} .btn`, 'border-radius', v)
      else if (prop === 'label font family') mergeRule(bucket, `${BTN} .btn`, 'font-family', v)
      else if (prop === 'label font weight') mergeRule(bucket, `${BTN} .btn`, 'font-weight', v)
      else if (prop === 'label font size') mergeRule(bucket, `${BTN} .btn`, 'font-size', v)
      else if (prop === 'icon size (slots)') {
        mergeRule(bucket, `${BTN} .btn svg`, 'width', v)
        mergeRule(bucket, `${BTN} .btn svg`, 'height', v)
      }
    }
  }
  applyBaseChrome()

  const applyHeights = () => {
    eachRow(md, 'heights & padding', h)
    eachRow(md, 'size', h)
    function h(prop: string, v: string) {
      if (prop === 'small height') {
        mergeRule(bucket, `${BTN} .btn-sm`, 'height', v)
        mergeRule(bucket, `${BTN} .btn-icon-only.btn-sm`, 'height', v)
      } else if (prop === 'default height') {
        mergeRule(bucket, `${BTN} .btn-md`, 'height', v)
        mergeRule(bucket, `${BTN} .btn-icon-only.btn-md`, 'height', v)
      } else if (prop === 'large height') {
        mergeRule(bucket, `${BTN} .btn-lg`, 'height', v)
        mergeRule(bucket, `${BTN} .btn-icon-only.btn-lg`, 'height', v)
      } else if (prop === 'horizontal padding (sm, md)') {
        mergeRule(bucket, `${BTN} .btn-sm`, 'padding', `0 ${v}`)
        mergeRule(bucket, `${BTN} .btn-md`, 'padding', `0 ${v}`)
      } else if (prop === 'horizontal padding (lg)') {
        mergeRule(bucket, `${BTN} .btn-lg`, 'padding', `0 ${v}`)
      } else if (prop === 'icon-only width (md)') {
        mergeRule(bucket, `${BTN} .btn-icon-only.btn-md`, 'width', v)
      } else if (prop === 'icon-only width (sm)') {
        mergeRule(bucket, `${BTN} .btn-icon-only.btn-sm`, 'width', v)
      } else if (prop === 'icon-only width (lg)') {
        mergeRule(bucket, `${BTN} .btn-icon-only.btn-lg`, 'width', v)
      }
    }
  }
  applyHeights()

  const applyFills = () => {
    eachRow(md, 'default fills & labels', f)
    eachRow(md, 'type', f)
    function f(prop: string, v: string) {
      if (prop === 'primary fill') mergeRule(bucket, `${BTN} .btn.btn-primary`, 'background', v)
      else if (prop === 'primary label') mergeRule(bucket, `${BTN} .btn.btn-primary`, 'color', v)
      else if (prop === 'special fill') mergeRule(bucket, `${BTN} .btn.btn-special`, 'background', v)
      else if (prop === 'monetize fill') mergeRule(bucket, `${BTN} .btn.btn-monetize`, 'background', v)
      else if (prop === 'destructive fill') mergeRule(bucket, `${BTN} .btn.btn-destructive`, 'background', v)
    else if (prop === 'secondary surface') mergeRule(bucket, `${BTN} .btn.btn-secondary`, 'background', v)
    else if (prop === 'secondary label') mergeRule(bucket, `${BTN} .btn.btn-secondary`, 'color', v)
    else if (prop === 'secondary outline' || prop === 'secondary border')
      mergeRule(bucket, `${BTN} .btn.btn-secondary`, 'border', `1px solid ${v}`)
      else if (prop === 'tertiary label') mergeRule(bucket, `${BTN} .btn.btn-tertiary`, 'color', v)
      else if (prop === 'destructive secondary surface')
        mergeRule(bucket, `${BTN} .btn.btn-destructive-secondary`, 'background', v)
    else if (prop === 'destructive secondary label')
      mergeRule(bucket, `${BTN} .btn.btn-destructive-secondary`, 'color', v)
    else if (prop === 'destructive secondary outline' || prop === 'destructive secondary border')
      mergeRule(bucket, `${BTN} .btn.btn-destructive-secondary`, 'border', `1px solid ${v}`)
      else if (prop === 'disabled background')
        mergeRule(bucket, `${BTN} .btn[disabled], ${BTN} .btn.disabled`, 'background', v)
      else if (prop === 'disabled label')
        mergeRule(bucket, `${BTN} .btn[disabled], ${BTN} .btn.disabled`, 'color', v)
    }
  }
  applyFills()

  const iconSlot = (prop: string, v: string) => {
    if (prop === 'icon size (slots)' || prop === 'slot icon size') {
      mergeRule(bucket, `${BTN} .btn svg`, 'width', v)
      mergeRule(bucket, `${BTN} .btn svg`, 'height', v)
    } else if (prop === 'icon color' || prop === 'glyph color') {
      mergeRule(bucket, `${BTN} .btn svg`, 'color', v)
    }
  }
  eachRow(md, 'left icon', iconSlot)
  eachRow(md, 'right icon', iconSlot)

  const sim = (state: string) =>
    `${BTN}[data-button-preview-state="${state}"], ${BTN} .btn-exp-state-sim[data-button-preview-state="${state}"]`
  const simBtn = (state: string, variantClass: string) =>
    `${sim(state)} .btn.btn-${variantClass}:not(:disabled):not([aria-busy="true"])`
  const focusShadow = (v: string, mixPct: number) =>
    `0 0 0 2px color-mix(in srgb, ${v} ${mixPct}%, transparent)`

  eachRow(md, 'state', (prop, v) => {
    if (prop === 'disabled background')
      mergeRule(bucket, `${BTN} .btn[disabled], ${BTN} .btn.disabled`, 'background', v)
    else if (prop === 'disabled label')
      mergeRule(bucket, `${BTN} .btn[disabled], ${BTN} .btn.disabled`, 'color', v)
    else if (prop === 'primary hover background') mergeRule(bucket, simBtn('hover', 'primary'), 'background', v)
    else if (prop === 'primary pressed background') mergeRule(bucket, simBtn('pressed', 'primary'), 'background', v)
    else if (prop === 'primary focus ring') mergeRule(bucket, simBtn('focused', 'primary'), 'box-shadow', focusShadow(v, 50))
    else if (prop === 'special hover background') mergeRule(bucket, simBtn('hover', 'special'), 'background', v)
    else if (prop === 'special pressed background') mergeRule(bucket, simBtn('pressed', 'special'), 'background', v)
    else if (prop === 'special focus ring') mergeRule(bucket, simBtn('focused', 'special'), 'box-shadow', focusShadow(v, 50))
    else if (prop === 'monetize hover background') mergeRule(bucket, simBtn('hover', 'monetize'), 'background', v)
    else if (prop === 'monetize pressed background') mergeRule(bucket, simBtn('pressed', 'monetize'), 'background', v)
    else if (prop === 'monetize focus ring') mergeRule(bucket, simBtn('focused', 'monetize'), 'box-shadow', focusShadow(v, 50))
    else if (prop === 'secondary hover background') mergeRule(bucket, simBtn('hover', 'secondary'), 'background', v)
    else if (prop === 'secondary hover label') mergeRule(bucket, simBtn('hover', 'secondary'), 'color', v)
    else if (prop === 'secondary pressed background') mergeRule(bucket, simBtn('pressed', 'secondary'), 'background', v)
    else if (prop === 'secondary pressed label') mergeRule(bucket, simBtn('pressed', 'secondary'), 'color', v)
    else if (prop === 'secondary focus ring') mergeRule(bucket, simBtn('focused', 'secondary'), 'box-shadow', focusShadow(v, 45))
    else if (prop === 'tertiary hover background') mergeRule(bucket, simBtn('hover', 'tertiary'), 'background', v)
    else if (prop === 'tertiary hover label') mergeRule(bucket, simBtn('hover', 'tertiary'), 'color', v)
    else if (prop === 'tertiary pressed background') mergeRule(bucket, simBtn('pressed', 'tertiary'), 'background', v)
    else if (prop === 'tertiary pressed label') mergeRule(bucket, simBtn('pressed', 'tertiary'), 'color', v)
    else if (prop === 'tertiary focus ring') mergeRule(bucket, simBtn('focused', 'tertiary'), 'box-shadow', focusShadow(v, 45))
    else if (prop === 'destructive hover background') mergeRule(bucket, simBtn('hover', 'destructive'), 'background', v)
    else if (prop === 'destructive pressed background') mergeRule(bucket, simBtn('pressed', 'destructive'), 'background', v)
    else if (prop === 'destructive focus ring') mergeRule(bucket, simBtn('focused', 'destructive'), 'box-shadow', focusShadow(v, 50))
    else if (prop === 'destructive secondary hover background')
      mergeRule(bucket, simBtn('hover', 'destructive-secondary'), 'background', v)
    else if (prop === 'destructive secondary pressed background')
      mergeRule(bucket, simBtn('pressed', 'destructive-secondary'), 'background', v)
    else if (prop === 'destructive secondary pressed label')
      mergeRule(bucket, simBtn('pressed', 'destructive-secondary'), 'color', v)
    else if (prop === 'destructive secondary focus ring')
      mergeRule(bucket, simBtn('focused', 'destructive-secondary'), 'box-shadow', focusShadow(v, 45))
  })
}

export function buildButtonPreviewOverrideCss(md: string): string {
  const bucket = new Map<string, Record<string, string>>()
  mergeButtonPreviewOverridesFromMd(md, bucket, '.btn-matrix-preview .btn-preview-stage')
  return emitCss(bucket)
}

export function buildButtonExperimentPreviewOverrideCss(md: string): string {
  const bucket = new Map<string, Record<string, string>>()
  mergeButtonPreviewOverridesFromMd(md, bucket, '.btn-experiment-matrix-preview .btn-preview-stage')
  return emitCss(bucket)
}

export function buildAccordionPreviewOverrideCss(
  md: string,
  stageRoot: string = '.accordion-matrix-preview .btn-preview-stage',
): string {
  const bucket = new Map<string, Record<string, string>>()
  const ACC = stageRoot
  let triggerPadX = ''
  let triggerPadY = ''
  let bodyPadX = ''
  let bodyPadBottom = ''

  for (const sec of parseTokenPropertySections(md)) {
    const title = normProp(sec.sectionTitle)
    for (const row of sec.rows) {
      const v = toVarRef(row.token)
      if (!v) continue
      const p = normProp(row.property)

      if (title === 'container') {
        if (p === 'column gap' || p === 'widget column gap') mergeRule(bucket, `${ACC} .accordion`, 'gap', v)
        else if (p === 'item corner radius') mergeRule(bucket, `${ACC} .accordion-item`, 'border-radius', v)
        else if (p === 'outlined border')
          mergeRule(bucket, `${ACC} .accordion-item`, 'border', `1px solid ${v}`)
        else if (p === 'filled row background' || p === 'filled group shell background')
          mergeRule(bucket, `${ACC} .accordion--unified-filled`, 'background', v)
        else if (p === 'page list hairline' || p === 'page hairline dividers') {
          mergeRule(bucket, `${ACC} .accordion--layout-page`, 'border-top-color', v)
          mergeRule(bucket, `${ACC} .accordion--layout-page .accordion-item`, 'border-bottom-color', v)
        }
      } else if (title === 'filled tone') {
        if (p === 'default filled shell background')
          mergeRule(
            bucket,
            `${ACC} .accordion--unified-filled:not(.accordion--filled-tone-subdued)`,
            'background',
            v,
          )
        else if (p === 'subdued filled shell background')
          mergeRule(bucket, `${ACC} .accordion--unified-filled.accordion--filled-tone-subdued`, 'background', v)
      } else if (title === 'title row') {
        if (p === 'title color') mergeRule(bucket, `${ACC} .accordion-trigger`, 'color', v)
        else if (p === 'title size') mergeRule(bucket, `${ACC} .accordion-trigger`, 'font-size', v)
        else if (p === 'row gap') mergeRule(bucket, `${ACC} .accordion-trigger`, 'gap', v)
        else if (p === 'row horizontal padding') triggerPadX = v
        else if (p === 'row vertical padding') triggerPadY = v
      } else if (title === 'content area') {
        if (p === 'body text color') mergeRule(bucket, `${ACC} .accordion-body`, 'color', v)
        else if (p === 'body horizontal padding') bodyPadX = v
        else if (p === 'body bottom padding') bodyPadBottom = v
      }
    }
  }

  if (triggerPadX || triggerPadY) {
    const px = triggerPadX || 'var(--space-lg)'
    const py = triggerPadY || 'var(--space-md)'
    mergeRule(bucket, `${ACC} .accordion-trigger`, 'padding', `${py} ${px}`)
  }

  if (bodyPadX || bodyPadBottom) {
    const x = bodyPadX || 'var(--space-lg)'
    const b = bodyPadBottom || 'var(--space-md)'
    mergeRule(bucket, `${ACC} .accordion-body`, 'padding', `0 ${x} ${b}`)
  }

  return emitCss(bucket)
}

export function buildAccordionExperimentPreviewOverrideCss(md: string): string {
  return buildAccordionPreviewOverrideCss(md, '.accordion-experiment-matrix-preview .btn-preview-stage')
}

const RAD = '.radio-matrix-preview .btn-preview-stage'

export function buildRadioPreviewOverrideCss(md: string): string {
  const bucket = new Map<string, Record<string, string>>()

  eachRow(md, 'row layout', (prop, v) => {
    if (prop === 'row gap') mergeRule(bucket, `${RAD} .check-row`, 'gap', v)
  })

  eachRow(md, 'hit target', (prop, v) => {
    if (prop === 'shell size') {
      mergeRule(bucket, `${RAD} .radio-control-hit`, 'width', v)
      mergeRule(bucket, `${RAD} .radio-control-hit`, 'height', v)
    }
  })

  eachRow(md, 'control circle', (prop, v) => {
    if (prop === 'default border')
      mergeRule(bucket, `${RAD} .radio-control:not(.selected):not(.error)`, 'border-color', v)
    if (prop === 'selected border')
      mergeRule(bucket, `${RAD} .radio-control.selected:not(.error)`, 'border-color', v)
    if (prop === 'dot fill') {
      mergeRule(bucket, `${RAD} .radio-control.selected:not(.error)::after`, 'background', v)
    }
  })

  eachRow(md, 'label text', (prop, v) => {
    if (prop === 'text color') mergeRule(bucket, `${RAD} .check-row .label`, 'color', v)
    if (prop === 'font size') mergeRule(bucket, `${RAD} .check-row .label`, 'font-size', v)
    if (prop === 'font weight') mergeRule(bucket, `${RAD} .check-row .label`, 'font-weight', v)
  })

  eachRow(md, 'focus ring', (prop, v) => {
    if (prop === 'ring')
      mergeRule(
        bucket,
        `${RAD} .check-row:focus-within:not(.disabled) .radio-control`,
        'box-shadow',
        `0 0 0 2px ${v}`,
      )
  })

  eachRow(md, 'error control', (prop, v) => {
    if (prop === 'border') mergeRule(bucket, `${RAD} .radio-control.error`, 'border-color', v)
    if (prop === 'dot fill') mergeRule(bucket, `${RAD} .radio-control.error.selected::after`, 'background', v)
  })

  eachRow(md, 'optional tag', (prop, v) => {
    if (prop === 'label to tag gap') mergeRule(bucket, `${RAD} .radio-tag`, 'margin-left', v)
    if (prop === 'corner radius') mergeRule(bucket, `${RAD} .radio-tag`, 'border-radius', v)
    if (prop === 'horizontal padding') mergeRule(bucket, `${RAD} .radio-tag`, 'padding', `0.125rem ${v}`)
    if (prop === 'background') mergeRule(bucket, `${RAD} .radio-tag`, 'background', v)
    if (prop === 'font size') mergeRule(bucket, `${RAD} .radio-tag`, 'font-size', v)
    if (prop === 'text color') mergeRule(bucket, `${RAD} .radio-tag`, 'color', v)
  })

  return emitCss(bucket)
}

const CB = '.checkbox-matrix-preview .btn-preview-stage'

export function buildCheckboxPreviewOverrideCss(md: string): string {
  const bucket = new Map<string, Record<string, string>>()

  eachRow(md, 'row layout', (prop, v) => {
    if (prop === 'row gap') mergeRule(bucket, `${CB} .check-row.checkbox-row`, 'gap', v)
  })

  eachRow(md, 'control (unchecked)', (prop, v) => {
    if (prop === 'border') mergeRule(bucket, `${CB} .check-control:not(.selected)`, 'border-color', v)
  })

  eachRow(md, 'control (selected)', (prop, v) => {
    if (prop === 'fill') {
      mergeRule(bucket, `${CB} .check-control.selected`, 'background', v)
    }
    if (prop === 'border') mergeRule(bucket, `${CB} .check-control.selected`, 'border-color', v)
    if (prop === 'glyph') mergeRule(bucket, `${CB} .check-control.selected svg`, 'color', v)
  })

  eachRow(md, 'focus', (prop, v) => {
    if (prop === 'ring')
      mergeRule(
        bucket,
        `${CB} .check-row.checkbox-row:focus-within:not(.disabled) .check-control`,
        'box-shadow',
        `0 0 0 2px ${v}`,
      )
  })

  eachRow(md, 'error unchecked', (prop, v) => {
    if (prop === 'border') mergeRule(bucket, `${CB} .check-control.error:not(.selected)`, 'border-color', v)
  })

  eachRow(md, 'error selected', (prop, v) => {
    if (prop === 'fill') mergeRule(bucket, `${CB} .check-control.error.selected`, 'background', v)
    if (prop === 'border') mergeRule(bucket, `${CB} .check-control.error.selected`, 'border-color', v)
    if (prop === 'glyph') mergeRule(bucket, `${CB} .check-control.error.selected svg`, 'color', v)
  })

  eachRow(md, 'label', (prop, v) => {
    if (prop === 'font weight') mergeRule(bucket, `${CB} .check-row.checkbox-row:not(.disabled) .label`, 'font-weight', v)
    if (prop === 'font size') mergeRule(bucket, `${CB} .check-row.checkbox-row:not(.disabled) .label`, 'font-size', v)
    if (prop === 'text color') mergeRule(bucket, `${CB} .check-row.checkbox-row:not(.disabled) .label`, 'color', v)
  })

  eachRow(md, 'error label', (prop, v) => {
    if (prop === 'text color')
      mergeRule(
        bucket,
        `${CB} .check-row.checkbox-row[data-state="error"]:not(.disabled) .label`,
        'color',
        v,
      )
  })

  eachRow(md, 'disabled label', (prop, v) => {
    if (prop === 'text color')
      mergeRule(bucket, `${CB} .check-row.checkbox-row.disabled .label`, 'color', v)
  })

  return emitCss(bucket)
}

/** Switch WYSIWYG mounts inside the same shell as Button (`btn-matrix-preview`). */
const SW = '.btn-matrix-preview .btn-preview-stage'

export function buildSwitchPreviewOverrideCss(md: string): string {
  const bucket = new Map<string, Record<string, string>>()

  eachRow(md, 'row layout', (prop, v) => {
    if (prop === 'row gap') mergeRule(bucket, `${SW} .switch-row`, 'gap', v)
  })

  eachRow(md, 'track off default', (prop, v) => {
    if (prop === 'background') mergeRule(bucket, `${SW} .switch-btn:not(.is-on) .switch-track`, 'background', v)
    if (prop === 'border') mergeRule(bucket, `${SW} .switch-btn:not(.is-on) .switch-track`, 'border-color', v)
  })

  eachRow(md, 'track off hover', (prop, v) => {
    if (prop === 'background') {
      mergeRule(
        bucket,
        `${SW} .switch-row:not(.disabled):hover .switch-btn:not(:disabled):not(.is-on) .switch-track`,
        'background',
        v,
      )
    }
    if (prop === 'border') {
      mergeRule(
        bucket,
        `${SW} .switch-row:not(.disabled):hover .switch-btn:not(:disabled):not(.is-on) .switch-track`,
        'border-color',
        v,
      )
    }
  })

  eachRow(md, 'knob off', (prop, v) => {
    if (prop === 'fill') mergeRule(bucket, `${SW} .switch-btn:not(.is-on) .switch-knob`, 'background', v)
  })

  eachRow(md, 'track on', (prop, v) => {
    if (prop === 'background') mergeRule(bucket, `${SW} .switch-btn.is-on .switch-track`, 'background', v)
    if (prop === 'border') mergeRule(bucket, `${SW} .switch-btn.is-on .switch-track`, 'border-color', v)
  })

  eachRow(md, 'knob on', (prop, v) => {
    if (prop === 'fill') mergeRule(bucket, `${SW} .switch-btn.is-on .switch-knob`, 'background', v)
  })

  eachRow(md, 'knob on hover', (prop, v) => {
    if (prop === 'inset outline') {
      mergeRule(
        bucket,
        `${SW} .switch-row:not(.disabled):hover .switch-btn:not(:disabled).is-on .switch-knob`,
        'box-shadow',
        `inset 0 0 0 1px ${v}`,
      )
    }
  })

  eachRow(md, 'focus ring', (prop, v) => {
    if (prop === 'ring')
      mergeRule(bucket, `${SW} .switch-btn:focus-visible .switch-track`, 'box-shadow', `0 0 0 1px ${v}`)
  })

  eachRow(md, 'label', (prop, v) => {
    if (prop === 'font weight') mergeRule(bucket, `${SW} .switch-row:not(.disabled) .switch-label`, 'font-weight', v)
    if (prop === 'font size') mergeRule(bucket, `${SW} .switch-row:not(.disabled) .switch-label`, 'font-size', v)
    if (prop === 'text color') mergeRule(bucket, `${SW} .switch-row:not(.disabled) .switch-label`, 'color', v)
  })

  eachRow(md, 'label disabled', (prop, v) => {
    if (prop === 'text color') mergeRule(bucket, `${SW} .switch-row.disabled .switch-label`, 'color', v)
  })

  return emitCss(bucket)
}

const FLD = '.field-matrix-preview .btn-preview-stage'

function stripMdCell(s: string): string {
  return s.trim().replace(/^`+|`+$/g, '')
}

/** Adjacent markdown pipe tables (non-| lines flush pending table). */
function parseMarkdownPipeTables(section: string): string[][][] {
  const tables: string[][][] = []
  let cur: string[][] = []
  for (const line of section.replace(/\r\n/g, '\n').split('\n')) {
    const t = line.trim()
    if (!t.startsWith('|')) {
      if (cur.length) {
        tables.push(cur)
        cur = []
      }
      continue
    }
    const cells = t.split('|').slice(1, -1).map((c) => stripMdCell(c))
    if (cells.length && cells.every((c) => /^[-:\s]+$/.test(c))) continue
    cur.push(cells)
  }
  if (cur.length) tables.push(cur)
  return tables
}

function firstCssVarToken(cell: string): string | null {
  const m = stripMdCell(cell).match(/--[a-z0-9-]+/i)
  return m ? m[0] : null
}

function cellToVarRef(cell: string): string | null {
  const tok = firstCssVarToken(cell)
  return tok ? toVarRef(tok) : null
}

function extractFocusRingVar(extraCell: string): string | null {
  const m = stripMdCell(extraCell).match(/var\((--[a-z0-9-]+)\)/i)
  return m?.[1] ? toVarRef(m[1]) : null
}

function sliceFieldSubsection(fieldMd: string, titleStem: string): string {
  const norm = fieldMd.replace(/\r\n/g, '\n')
  const escaped = titleStem.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const re = new RegExp(
    `(^|\\n)###\\s+${escaped}(?:\\([^)]*\\))?\\s*\\n([\\s\\S]*?)(?=\\n###\\s|\\n##\\s|$)`,
    'i',
  )
  const m = re.exec(norm)
  return m ? m[2].trim() : ''
}

function typographyTripleFromLine(line: string): { fw: string; fs: string; color: string } | null {
  const refs = [...line.matchAll(/--[a-z0-9-]+/gi)]
    .map((x) => toVarRef(x[0]))
    .filter(Boolean) as string[]
  if (refs.length >= 3) return { fw: refs[0], fs: refs[1], color: refs[2] }
  return null
}

function parseLabelIntro(line: string): { fw: string; fs: string; color: string } | null {
  const fwTok = line.match(/`(--font-medium)`/)?.[1]
  const colorTok = line.match(/`(--text-highlight)`/)?.[1]
  const rem = line.match(/`(0\.875rem)`/)?.[1]
  if (!fwTok || !rem || !colorTok) return null
  const fw = toVarRef(fwTok)
  const color = toVarRef(colorTok)
  if (!fw || !color) return null
  return { fw, fs: rem, color }
}

/** Reads style-guide tables/prose from `field-tokenized.md`-shaped Field docs. */
function mergeFieldStyleGuideMdOverrides(md: string, bucket: Map<string, Record<string, string>>) {
  const inputSel = `${FLD} .field .input-field`

  const ti = sliceMarkdownSection(md, 'TextInput')
  if (ti) {
    for (const table of parseMarkdownPipeTables(ti)) {
      if (!table.length) continue
      const h0 = (table[0][0] ?? '').toLowerCase()
      if (h0 === 'state') {
        for (let i = 1; i < table.length; i++) {
          const row = table[i]
          const state = stripMdCell(row[0] ?? '').toLowerCase()
          const bg = cellToVarRef(row[1] ?? '')
          const border = cellToVarRef(row[2] ?? '')
          const extra = row[3] ?? ''
          if (state === 'default') {
            if (bg) mergeRule(bucket, inputSel, 'background', bg)
            if (border) mergeRule(bucket, inputSel, 'border-color', border)
          } else if (state === 'hover') {
            if (border) {
              mergeRule(
                bucket,
                `${inputSel}:hover:not(:disabled):not(.disabled)`,
                'border-color',
                border,
              )
            }
          } else if (state === 'focus') {
            const fsel = `${inputSel}:focus, ${inputSel}.focus`
            if (bg) mergeRule(bucket, fsel, 'background', bg)
            if (border) mergeRule(bucket, fsel, 'border-color', border)
            const ring = extractFocusRingVar(extra)
            if (ring) mergeRule(bucket, fsel, 'box-shadow', `0 0 0 2px ${ring}`)
          } else if (state === 'error') {
            if (border) mergeRule(bucket, `${inputSel}.error`, 'border-color', border)
          } else if (state === 'disabled') {
            if (bg) mergeRule(bucket, `${inputSel}:disabled, ${inputSel}.disabled`, 'background', bg)
            mergeRule(bucket, `${inputSel}:disabled, ${inputSel}.disabled`, 'opacity', '0.5')
            mergeRule(bucket, `${inputSel}:disabled, ${inputSel}.disabled`, 'cursor', 'not-allowed')
          }
        }
      } else if (h0 === 'slot') {
        for (let i = 1; i < table.length; i++) {
          const row = table[i]
          const slot = stripMdCell(row[0] ?? '').toLowerCase()
          const tok = cellToVarRef(row[1] ?? '')
          if (!tok) continue
          if (slot.includes('placeholder')) {
            mergeRule(bucket, `${inputSel}::placeholder`, 'color', tok)
          } else if (slot.includes('value')) {
            mergeRule(bucket, inputSel, 'color', tok)
          } else if (slot.includes('icon')) {
            mergeRule(bucket, `${FLD} .field-input-suffix`, 'color', tok)
            mergeRule(bucket, `${FLD} .field-password-toggle`, 'color', tok)
          }
        }
      }
    }

    const fontLine = ti.split('\n').find((l) => /^Font:\s*Inter/i.test(l.trim()))
    if (fontLine) {
      const refs = [...fontLine.matchAll(/--[a-z0-9-]+/gi)].map((m) => toVarRef(m[0])).filter(Boolean) as string[]
      if (refs[0]) mergeRule(bucket, inputSel, 'font-weight', refs[0])
      if (refs[1]) mergeRule(bucket, inputSel, 'font-size', refs[1])
      if (refs[2]) mergeRule(bucket, inputSel, 'line-height', refs[2])
    }
  }

  const fb = sliceMarkdownSection(md, 'Field')
  if (fb) {
    const gapMatch = fb.match(/gap:\s*`?(--[\w-]+)`?/i)
    const gapTok = gapMatch?.[1] ? toVarRef(gapMatch[1]) : null
    if (gapTok) mergeRule(bucket, `${FLD} .field`, 'gap', gapTok)

    const labelBody = sliceFieldSubsection(fb, 'Label')
    if (labelBody) {
      const introLine = labelBody.split('\n').find((l) => /^Inter\s/.test(l.trim()))
      const intro = introLine ? parseLabelIntro(introLine) : null
      if (intro) {
        mergeRule(bucket, `${FLD} .field-label`, 'font-weight', intro.fw)
        mergeRule(bucket, `${FLD} .field-label`, 'font-size', intro.fs)
        mergeRule(bucket, `${FLD} .field-label`, 'color', intro.color)
      }

      const rowGapRaw = labelBody.match(/label row\s*\(\s*`([^`]+)`\s*\)/i)?.[1]
      const rowGapTok = rowGapRaw?.match(/--[\w-]+/i)?.[0]
      const rowGap = rowGapTok ? toVarRef(rowGapTok) : null
      if (rowGap) mergeRule(bucket, `${FLD} .field-label-row`, 'gap', rowGap)

      for (const table of parseMarkdownPipeTables(labelBody)) {
        if (!table.length || (table[0][0] ?? '').toLowerCase() !== 'element') continue
        for (let i = 1; i < table.length; i++) {
          const row = table[i]
          const el = stripMdCell(row[0] ?? '').toLowerCase()
          const spec = row[1] ?? ''
          if (el.includes('required marker')) {
            const c = cellToVarRef(spec)
            if (c) mergeRule(bucket, `${FLD} .field-required`, 'color', c)
          } else if (el.includes('optional')) {
            const trip = typographyTripleFromLine(spec)
            if (trip) {
              mergeRule(bucket, `${FLD} .field-optional-tag`, 'font-weight', trip.fw)
              mergeRule(bucket, `${FLD} .field-optional-tag`, 'font-size', trip.fs)
              mergeRule(bucket, `${FLD} .field-optional-tag`, 'color', trip.color)
            }
          }
        }
      }
    }

    const descBody = sliceFieldSubsection(fb, 'Description')
    if (descBody) {
      const line = descBody.split('\n').find((l) => /Inter/.test(l) && /--/.test(l))
      const trip = line ? typographyTripleFromLine(line) : null
      if (trip) {
        mergeRule(bucket, `${FLD} .field-description`, 'font-weight', trip.fw)
        mergeRule(bucket, `${FLD} .field-description`, 'font-size', trip.fs)
        mergeRule(bucket, `${FLD} .field-description`, 'color', trip.color)
      }
    }

    const errBody = sliceFieldSubsection(fb, 'Error message')
    if (errBody) {
      const line = errBody.split('\n').find((l) => /Inter/.test(l) && /--/.test(l))
      const trip = line ? typographyTripleFromLine(line) : null
      if (trip) {
        mergeRule(bucket, `${FLD} .field-error`, 'font-weight', trip.fw)
        mergeRule(bucket, `${FLD} .field-error`, 'font-size', trip.fs)
        mergeRule(bucket, `${FLD} .field-error`, 'color', trip.color)
      }
    }
  }
}

export function buildFieldPreviewOverrideCss(md: string): string {
  const bucket = new Map<string, Record<string, string>>()

  mergeFieldStyleGuideMdOverrides(md, bucket)

  eachRow(md, 'field layout', (prop, v) => {
    if (prop === 'column gap') mergeRule(bucket, `${FLD} .field`, 'gap', v)
  })

  eachRow(md, 'label', (prop, v) => {
    if (prop === 'font weight') mergeRule(bucket, `${FLD} .field-label`, 'font-weight', v)
    if (prop === 'font size') mergeRule(bucket, `${FLD} .field-label`, 'font-size', v)
    if (prop === 'text color') mergeRule(bucket, `${FLD} .field-label`, 'color', v)
  })

  eachRow(md, 'required marker', (prop, v) => {
    if (prop === 'text color') mergeRule(bucket, `${FLD} .field-required`, 'color', v)
  })

  eachRow(md, 'optional tag', (prop, v) => {
    if (prop === 'font weight') mergeRule(bucket, `${FLD} .field-optional-tag`, 'font-weight', v)
    if (prop === 'font size') mergeRule(bucket, `${FLD} .field-optional-tag`, 'font-size', v)
    if (prop === 'text color') mergeRule(bucket, `${FLD} .field-optional-tag`, 'color', v)
  })

  eachRow(md, 'description', (prop, v) => {
    if (prop === 'font size') mergeRule(bucket, `${FLD} .field-description`, 'font-size', v)
    if (prop === 'text color') mergeRule(bucket, `${FLD} .field-description`, 'color', v)
  })

  eachRow(md, 'error message', (prop, v) => {
    if (prop === 'font size') mergeRule(bucket, `${FLD} .field-error`, 'font-size', v)
    if (prop === 'text color') mergeRule(bucket, `${FLD} .field-error`, 'color', v)
  })

  eachRow(md, 'inner input base', (prop, v) => {
    const sel = `${FLD} .field .input-field`
    if (prop === 'row gap (internal)') mergeRule(bucket, sel, 'gap', v)
    else if (prop === 'height') mergeRule(bucket, sel, 'height', v)
    else if (prop === 'horizontal padding') mergeRule(bucket, sel, 'padding', `0 ${v}`)
    else if (prop === 'corner radius') mergeRule(bucket, sel, 'border-radius', v)
    else if (prop === 'default border') mergeRule(bucket, sel, 'border', `1px solid ${v}`)
    else if (prop === 'background') mergeRule(bucket, sel, 'background', v)
    else if (prop === 'value text') mergeRule(bucket, sel, 'color', v)
    else if (prop === 'font family') mergeRule(bucket, sel, 'font-family', v)
    else if (prop === 'font size') mergeRule(bucket, sel, 'font-size', v)
  })

  eachRow(md, 'inner placeholder', (prop, v) => {
    if (prop === 'placeholder text')
      mergeRule(bucket, `${FLD} .field .input-field::placeholder`, 'color', v)
  })

  eachRow(md, 'inner hover', (prop, v) => {
    if (prop === 'hover border') {
      mergeRule(
        bucket,
        `${FLD} .field .input-field:hover:not(:disabled):not(.disabled)`,
        'border-color',
        v,
      )
    }
  })

  eachRow(md, 'inner focus', (prop, v) => {
    const sel = `${FLD} .field .input-field:focus, ${FLD} .field .input-field.focus`
    if (prop === 'focus border') mergeRule(bucket, sel, 'border-color', v)
    else if (prop === 'focus background') mergeRule(bucket, sel, 'background', v)
    else if (prop === 'focus ring (shadow)') mergeRule(bucket, sel, 'box-shadow', `0 0 0 2px ${v}`)
  })

  eachRow(md, 'inner error border', (prop, v) => {
    if (prop === 'error border') mergeRule(bucket, `${FLD} .field .input-field.error`, 'border-color', v)
  })

  eachRow(md, 'inner disabled', (prop, v) => {
    if (prop === 'disabled background') {
      mergeRule(
        bucket,
        `${FLD} .field .input-field:disabled, ${FLD} .field .input-field.disabled`,
        'background',
        v,
      )
    }
  })

  return emitCss(bucket)
}

const MDL = '.modal-matrix-preview .btn-preview-stage'
const MODAL_DOT = '\u00b7'

export function buildModalPreviewOverrideCss(md: string): string {
  const bucket = new Map<string, Record<string, string>>()
  const shell = normProp(`Modal ${MODAL_DOT} shell`)
  const titleBar = normProp(`Modal ${MODAL_DOT} title bar`)
  const content = normProp(`Modal ${MODAL_DOT} content`)
  const footer = normProp(`Modal ${MODAL_DOT} footer`)

  eachRow(md, shell, (prop, v) => {
    const sel = `${MDL} .modal-demo`
    if (prop === 'background') mergeRule(bucket, sel, 'background', v)
    else if (prop === 'border') mergeRule(bucket, sel, 'border', `1px solid ${v}`)
    else if (prop === 'corner radius') mergeRule(bucket, sel, 'border-radius', v)
  })

  eachRow(md, titleBar, (prop, v) => {
    const sel = `${MDL} .modal-demo .modal-titlebar`
    if (prop === 'border bottom') mergeRule(bucket, sel, 'border-bottom', `1px solid ${v}`)
    else if (prop === 'title color') mergeRule(bucket, sel, 'color', v)
  })

  eachRow(md, content, (prop, v) => {
    const sel = `${MDL} .modal-demo .modal-body`
    if (prop === 'padding') mergeRule(bucket, sel, 'padding', v)
    else if (prop === 'body color') mergeRule(bucket, sel, 'color', v)
  })

  eachRow(md, footer, (prop, v) => {
    if (prop === 'padding') mergeRule(bucket, `${MDL} .modal-demo .modal-footer`, 'padding', v)
  })

  return emitCss(bucket)
}

const MNU = '.menu-matrix-preview .btn-preview-stage'

export function buildMenuPreviewOverrideCss(md: string): string {
  const bucket = new Map<string, Record<string, string>>()

  eachRow(md, 'menu · panel', (prop, v) => {
    const sel = `${MNU} .menu-demo`
    if (prop === 'background') mergeRule(bucket, sel, 'background', v)
    else if (prop === 'border color') mergeRule(bucket, sel, 'border', `1px solid ${v}`)
    else if (prop === 'corner radius') mergeRule(bucket, sel, 'border-radius', v)
  })

  eachRow(md, 'menu · search', (prop, v) => {
    if (prop === 'row height') mergeRule(bucket, `${MNU} .menu-search`, 'height', v)
    else if (prop === 'horizontal padding') mergeRule(bucket, `${MNU} .menu-search`, 'padding', `0 ${v}`)
    else if (prop === 'row bottom border')
      mergeRule(bucket, `${MNU} .menu-search`, 'border-bottom', `1px solid ${v}`)
    else if (prop === 'icon color') mergeRule(bucket, `${MNU} .menu-search-icon`, 'color', v)
    else if (prop === 'placeholder color')
      mergeRule(bucket, `${MNU} .menu-search-input::placeholder`, 'color', v)
    else if (prop === 'input text color') mergeRule(bucket, `${MNU} .menu-search-input`, 'color', v)
  })

  eachRow(md, 'menu · section', (prop, v) => {
    if (prop === 'section divider')
      mergeRule(bucket, `${MNU} .menu-between-sections`, 'border-top', `1px solid ${v}`)
  })

  eachRow(md, 'menu · section title', (prop, v) => {
    if (prop === 'title color') mergeRule(bucket, `${MNU} .menu-section-title`, 'color', v)
  })

  eachRow(md, 'menu · item', (prop, v) => {
    if (prop === 'default label') mergeRule(bucket, `${MNU} .menu-item`, 'color', v)
    else if (prop === 'hover background')
      mergeRule(bucket, `${MNU} .menu-item:hover:not(:disabled)`, 'background', v)
    else if (prop === 'hover label')
      mergeRule(bucket, `${MNU} .menu-item:hover:not(:disabled)`, 'color', v)
    else if (prop === 'active background') mergeRule(bucket, `${MNU} .menu-item.active`, 'background', v)
    else if (prop === 'danger label') mergeRule(bucket, `${MNU} .menu-item.danger`, 'color', v)
    else if (prop === 'disabled label')
      mergeRule(bucket, `${MNU} .menu-item:disabled`, 'color', v)
  })

  eachRow(md, 'menu · shortcut slot', (prop, v) => {
    if (prop === 'shortcut text') mergeRule(bucket, `${MNU} .menu-item-shortcut`, 'color', v)
  })

  eachRow(md, 'menu · action bar', (prop, v) => {
    if (prop === 'top border')
      mergeRule(bucket, `${MNU} .menu-action-bar`, 'border-top', `1px solid ${v}`)
    else if (prop === 'button hover background')
      mergeRule(bucket, `${MNU} .menu-action-btn:hover`, 'background', v)
    else if (prop === 'button label') mergeRule(bucket, `${MNU} .menu-action-btn`, 'color', v)
    else if (prop === 'button hover label')
      mergeRule(bucket, `${MNU} .menu-action-btn:hover`, 'color', v)
  })

  return emitCss(bucket)
}

const MET = '.metric-card-matrix-preview .btn-preview-stage'

export function buildMetricCardPreviewOverrideCss(md: string): string {
  const bucket = new Map<string, Record<string, string>>()

  eachRow(md, 'metric card · shell', (prop, v) => {
    const sel = `${MET} .metric-card`
    if (prop === 'background') mergeRule(bucket, sel, 'background', v)
    else if (prop === 'border') mergeRule(bucket, sel, 'border', `1px solid ${v}`)
    else if (prop === 'corner radius') mergeRule(bucket, sel, 'border-radius', v)
  })

  eachRow(md, 'metric card · title', (prop, v) => {
    if (prop === 'title weight') mergeRule(bucket, `${MET} .metric-card-title`, 'font-weight', v)
    else if (prop === 'title color') mergeRule(bucket, `${MET} .metric-card-title`, 'color', v)
  })

  eachRow(md, 'metric card · header icon', (prop, v) => {
    if (prop === 'icon color') mergeRule(bucket, `${MET} .metric-card-header-icon`, 'color', v)
  })

  eachRow(md, 'metric card · value', (prop, v) => {
    if (prop === 'value color') mergeRule(bucket, `${MET} .metric-value`, 'color', v)
  })

  eachRow(md, 'metric card · trend', (prop, v) => {
    const pos = `${MET} .metric-trend--up-positive, ${MET} .metric-trend--down-positive`
    const neg = `${MET} .metric-trend--up-negative, ${MET} .metric-trend--down-negative`
    if (prop === 'positive sentiment text') mergeRule(bucket, pos, 'color', v)
    else if (prop === 'negative sentiment text') mergeRule(bucket, neg, 'color', v)
  })

  eachRow(md, 'metric card · estimated', (prop, v) => {
    if (prop === 'border') mergeRule(bucket, `${MET} .metric-estimated`, 'border', `1px solid ${v}`)
    else if (prop === 'label color') mergeRule(bucket, `${MET} .metric-estimated`, 'color', v)
    else if (prop === 'info icon color') mergeRule(bucket, `${MET} .metric-estimated-icon`, 'color', v)
  })

  eachRow(md, 'metric card · chart', (prop, v) => {
    if (prop === 'primary stroke') mergeRule(bucket, `${MET} .metric-chart-svg polyline`, 'stroke', v)
    else if (prop === 'primary fill base') mergeRule(bucket, `${MET} .metric-bar-fill`, 'fill', v)
    else if (prop === 'today marker') mergeRule(bucket, `${MET} .metric-chart-svg circle`, 'fill', v)
  })

  return emitCss(bucket)
}

export function buildComponentPreviewOverrideCss(componentName: string, md: string): string {
  switch (componentName) {
    case 'Button':
      return buildButtonPreviewOverrideCss(md)
    case 'ButtonExperiment':
      return buildButtonExperimentPreviewOverrideCss(md)
    case 'Field':
      return buildFieldPreviewOverrideCss(md)
    case 'Modal':
      return buildModalPreviewOverrideCss(md)
    case 'Accordion':
      return buildAccordionPreviewOverrideCss(md)
    case 'AccordionExperiment':
      return buildAccordionExperimentPreviewOverrideCss(md)
    case 'Radio':
      return buildRadioPreviewOverrideCss(md)
    case 'Checkbox':
      return buildCheckboxPreviewOverrideCss(md)
    case 'Switch':
      return buildSwitchPreviewOverrideCss(md)
    case 'Menu':
      return buildMenuPreviewOverrideCss(md)
    case 'MetricCard':
      return buildMetricCardPreviewOverrideCss(md)
    default:
      return ''
  }
}
