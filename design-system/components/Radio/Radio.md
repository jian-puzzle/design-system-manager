# Puzzle Design System – Radio

Single-select control: a native **`<input type="radio">`** (visually hidden) plus a circular indicator and label inside **`<label class="check-row">`**. Layout is flex with **`gap: var(--space-sm)`**. The studio WYSIWYG uses real **`Radio`** from **`Radio.tsx`**; chrome comes from **`ds.css`** (`.radio-control-hit`, `.radio-control`, `.radio-tag`). Token tables below drive the scoped preview overrides; production still ships from **`ds.css`** until you align sources.

## Row layout

| Property | Type | Token |
| ---------- | ---- | ----- |
| Row gap | spacing | --space-sm |

## Hit target

| Property | Type | Token |
| ---------- | ---- | ----- |
| Shell size | sizing | --icon-xl |

## Control circle

| Property | Type | Token |
| ---------- | ---- | ----- |
| Default border | theme | --outline-highlight |
| Selected border | theme | --outline-most-highlight |
| Dot fill | theme | --outline-most-highlight |

## Label text

| Property | Type | Token |
| ---------- | ---- | ----- |
| Text color | theme | --text-primary |
| Font size | typography | --type-body-size |
| Font weight | typography | --font-regular |

## Focus ring

| Property | Type | Token |
| ---------- | ---- | ----- |
| Ring | theme | --accent-special-base |

## Error control

| Property | Type | Token |
| ---------- | ---- | ----- |
| Border | theme | --outline-error |
| Dot fill | theme | --outline-error |

## Optional tag

| Property | Type | Token |
| ---------- | ---- | ----- |
| Label to tag gap | spacing | --space-sm |
| Corner radius | radius | --radius-full |
| Horizontal padding | spacing | --space-sm |
| Background | theme | --surface-lifted |
| Font size | typography | --type-label-size |
| Text color | theme | --text-secondary |

## States

| State | Border | Label |
| ----- | ------ | ----- |
| Default | `--outline-highlight` | `--text-primary` |
| Hover | `--outline-more-highlight` | `--text-primary` |
| Selected | `--outline-most-highlight` | `--text-primary` |
| Focused | (control) + `box-shadow: 0 0 0 2px var(--accent-special-base)` | `--text-primary` |
| Disabled | `opacity: 0.4` on row | `--text-secondary` |
| Error default | `--outline-error` | `--text-primary` |
| Error selected | `--outline-error` | `--text-primary` |

Transition on the control: **`border-color`**, **`box-shadow`** — **150ms ease** (see **`ds.css`**).

## Design reference — selection card

Bordered wrapper when radios need supporting copy or stronger grouping (not a separate component in this repo yet).

| Property | Value |
| -------- | ----- |
| Min height | `--space-4xl` |
| Padding | `--space-md` `--space-lg` |
| Radius | `--radius-sm` |
| Gap | `--space-sm` |

| Selected | Border | Background |
| -------- | ------ | ---------- |
| No | `--outline-base` | transparent |
| Yes | `--outline-most-highlight` | `--surface-lifted` |

## Design reference — group

Wrap options in **`role="radiogroup"`** (and **`aria-labelledby`** when a visible group label exists). Default stack: **`gap: var(--space-md)`**. Horizontal layout: **`gap: var(--space-lg)`**. Selection cards in a stack: **`gap: var(--space-sm)`**.

## Props

| Name | Type | Default |
| ---- | ---- | ------- |
| `checked` | `boolean` | `false` |
| `onChange` | `() => void` | _(optional)_ |
| `label` | `string` | _(optional)_ |
| `tagLabel` | `string` | _(optional)_ |
| `name` | `string` | _(optional)_ |
| `value` | `string` | derived from `label` or `"on"` |
| `disabled` | `boolean` | `false` |
| `state` | `'default' \| 'error'` | `'default'` |
| `id` | `string` | auto from `name` + `value` when possible |
| `className` | `string` | `''` |

## Accessibility

Use a **native radio** inside **`label`** (implemented here). For groups: **`role="radiogroup"`** + **`aria-labelledby`**. Error: **`aria-invalid="true"`** on the input when **`state="error"`**. Keyboard: arrow keys move focus between radios in the same **`name`** group; **Space** selects the focused option.

## Implementation rules

1. All colors via semantic tokens from **`theme`** — never hard-code hex in component CSS.
2. Use **`rem`** (base **16px**).
3. Hit target shell uses **`--icon-xl`**; the drawn circle stays **1.125rem** with **`--radius-full`**.
4. One selected value per **`name`** group; use **Checkbox** for multi-select.
5. Always expose a visible **`label`** or **`aria-label`** on the control.

