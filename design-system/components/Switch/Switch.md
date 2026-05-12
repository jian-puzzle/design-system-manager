# Puzzle Design System – Switch

Binary toggle for instant on/off settings. Implementation: **`<button type="button" role="switch">`** wrapping track + knob (**`.switch-track`** / **`.switch-knob`**), optional **`.switch-label`** to the right inside **`<label class="switch-row">`**. The studio WYSIWYG uses real **`Switch`** from **`Switch.tsx`** (same preview shell as Button / Accordion); chrome lives in **`ds.css`**. Token tables below drive scoped preview overrides; production still ships from **`ds.css`** until you align sources.

## Track & knob

Element: **`role="switch"`**. Track **`1.625rem × 0.9375rem`**, **`border-radius: 0.6875rem`**, **`1px`** inset padding. Knob **`0.6875rem`** circle, **`--radius-full`**. Knob slides via **`transform: translateX()`** (never `left` / `right`). Transitions: **`background-color`**, **`border-color`**, **`transform`** — **150ms ease**. Honor **`prefers-reduced-motion`**.

## Row layout

| Property | Type | Token |
| -------- | ---- | ----- |
| Row gap | spacing | --space-sm |

## Track off default

| Property | Type | Token |
| -------- | ---- | ----- |
| Background | theme | --outline-subdue |
| Border | theme | --outline-subdue |

## Track off hover

| Property | Type | Token |
| -------- | ---- | ----- |
| Background | theme | --outline-base |
| Border | theme | --outline-base |

## Knob off

| Property | Type | Token |
| -------- | ---- | ----- |
| Fill | theme | --icon-highlight |

## Track on

| Property | Type | Token |
| -------- | ---- | ----- |
| Background | theme | --icon-highlight |
| Border | theme | --icon-highlight |

## Knob on

| Property | Type | Token |
| -------- | ---- | ----- |
| Fill | theme | --surface-base |

## Knob on hover

| Property | Type | Token |
| -------- | ---- | ----- |
| Inset outline | theme | --outline-subdue |

## Focus ring

| Property | Type | Token |
| -------- | ---- | ----- |
| Ring | theme | --accent-special-base |

## Label

| Property | Type | Token |
| -------- | ---- | ----- |
| Font weight | typography | --font-medium |
| Font size | typography | --type-body-size |
| Text color | theme | --text-primary |

## Label disabled

| Property | Type | Token |
| -------- | ---- | ----- |
| Text color | theme | --text-secondary |

## States (reference)

Eight variants — On/Off × Default/Hover/Focus/Disabled. No pressed state.

| On/Off | State | Track | Knob | Extra |
| ------ | ----- | ----- | ---- | ----- |
| Off | Default | `--outline-subdue` bg + border | `--icon-highlight` | — |
| Off | Hover | `--outline-base` bg + border | `--icon-highlight` | — |
| Off | Focus | Same as Default | `--icon-highlight` | `box-shadow: 0 0 0 1px var(--accent-special-base)` |
| Off | Disabled | Same as Default | `--icon-highlight` | `opacity: 0.4` on control |
| On | Default | `--icon-highlight` | `--surface-base` | — |
| On | Hover | `--icon-highlight` | `--surface-base` + `--outline-subdue` inset | — |
| On | Focus | `--icon-highlight` | `--surface-base` | `box-shadow: 0 0 0 1px var(--accent-special-base)` |
| On | Disabled | `--icon-highlight` | `--surface-base` + inset | `opacity: 0.4` on control |

The On knob uses **`--surface-base`** so it visually reads against the track across light/dark. Disabled label drops to **`--text-secondary`** without extra opacity — only the control fades.

## Props

| Name | Type | Default |
| ---- | ---- | ------- |
| `on` | `boolean` | `false` |
| `onChange` | `(on: boolean) => void` | _(optional)_ |
| `disabled` | `boolean` | `false` |
| `label` | `string` | _(optional)_ |
| `ariaLabel` | `string` | `"Toggle"` when no `label` |
| `id` | `string` | _(optional)_ |
| `className` | `string` | `''` |

Design doc equivalences: **`on`** ↔ On/Off; use **`label`** for visible copy (**`hasLabel`** is implied when `label` is set).

## Accessibility

**`<button type="button" role="switch">`** with **`aria-checked`**. **`aria-disabled="true"`** when disabled. **Space** toggles; **Enter** does not toggle (handled in **`Switch.tsx`**). Label-less switches must pass **`aria-label`** via **`ariaLabel`** (or rely on the **`Toggle`** fallback only for demos).

## Implementation rules

1. Use Switch for immediate state changes only. Values that commit on submit use **Checkbox** or **Radio**.
2. All colors via **`theme.md`** tokens — never primitives, never hard-coded hex.
3. **`rem`** units (base **16px**). Single size only.
4. Animate **`transform`**, never **`left`** / **`right`**. Honor **`prefers-reduced-motion`**.
5. Label sits **right** of the track — never left.
