# Puzzle Design System – Field Style Guide

Form fields. Two layers: **TextInput** is the bare control (border, padding, value/placeholder, optional icons). **Field** wraps it with a label, optional description, and error message — and switches its inner slot to render variant types (Tel, Select, Datefield, Password, Code, Submittable).

---

## TextInput

The core control. Three sizes, five states, with optional leading/trailing icon slots.

### Sizes

| Size | Height | Side padding |
|------|--------|--------------|
| L | `--component-height-lg` (44px) | `--space-md` (12px) |
| M | `--component-height-md` (36px) | `--space-sm` (8px) |
| S | `--component-height-sm` (28px) | `--space-sm` (8px) |

Common across sizes: `border-radius: --radius-sm`, `gap: --space-sm` between icon and text, `border: 1px solid`, `min-width: 5.3125rem`.

### States

| State | Background | Border | Extra |
|-------|------------|--------|-------|
| Default | `--surface-lifted` | `--outline-subdue` | — |
| Hover | `--surface-lifted` | `--outline-highlight` | `cursor: pointer` |
| Focus | `--surface-base` | `--accent-special-base` | `box-shadow: 0 0 0 2px var(--outline-subdue)` (inner ring) |
| Error | `--surface-lifted` | `--accent-error-subdue` | — |
| Disabled | `--surface-lifted` | `--outline-subdue` | `opacity: 0.5`, `cursor: not-allowed` |

### Text

| Slot | Token |
|------|-------|
| Placeholder (empty) | `--text-secondary` |
| Value (filled) | `--text-highlight` |
| Leading/trailing icon | `--icon-secondary` |

Font: Inter `--font-regular`, `--type-body-size`, `line-height: --type-body-lh`.

### Props

`size` (`L | M | S`), `state`, `empty` (bool), `value`, `hasLeftIcon`, `hasRightIcon`, `leftIcon`, `rightIcon`.

---

## Field

Wraps TextInput with a label row above and an optional error message below.

### Layout

`display: flex`, `flex-direction: column`, `gap: --space-sm` between label, input, and error.

### Label

Inter `--font-medium`, `0.875rem` (14px), `--text-highlight`.

Optional inline elements in the label row (`gap: --space-sm`):

| Element | Spec |
|---------|------|
| Required marker (*) | `--accent-error-base` |
| "Optional" tag | Inter `--font-regular`, `--type-label-size`, `--text-tertiary` |
| Tooltip icon | `--icon-md`, `--icon-tertiary` |
| Label action button | Icon button, `--icon-md`, `--icon-secondary` |

### Description (optional)

Below the label, above the input. Inter `--font-regular`, `--type-label-size`, `--text-tertiary`.

### Error message

Below the input. Inter `--font-regular`, `--type-label-size`, `--text-error`. Only rendered when `hasError = true`. Shows alongside the Error state on the input.

### Props

`type`, `hasLabel`, `label`, `hasDescription`, `description`, `hasError`, `errorMessage`, `hasTooltip`, `hasLabelAction`, `isOptional`, `isRequired`.

---

## Field Types

The Field's inner slot swaps based on `type`. All types use TextInput sizing/states unless noted.

| Type | Inner slot |
|------|------------|
| **Textfield** | Single TextInput. |
| **Tel** | Country flag box (auto width, `--surface-lifted` bg) + number TextInput. Gap `0.625rem`. |
| **Select** | TextInput with trailing chevron-down (`--icon-md`, `--icon-secondary`). Opens a Menu (per `menus-tokenized.md`). |
| **Datefield** | TextInput with trailing calendar icon (`--icon-md`, `--icon-secondary`). Opens a date picker. |
| **Password** | TextInput with trailing eye-off / eye toggle (`--icon-md`, `--icon-secondary`). |
| **Code** | Six square TextInputs (size M, `--component-height-md` × `--component-height-md`), gap `--space-sm`. One char each. |
| **Submittable** | TextInput + Primary Button (per `buttons-tokenized.md`) inline. Gap `--space-sm`. |

---

## Accessibility

- Each input has a visible `<label>` (or `aria-labelledby` if visually hidden).
- Required fields use `aria-required="true"` and a visible `*` marker.
- Errors set `aria-invalid="true"` on the input and `aria-describedby` pointing to the error message.
- Focus ring uses `box-shadow`, not `outline`, so it follows the radius.
- Disabled uses `aria-disabled="true"` (and the `disabled` attribute) — both because text inputs need to actually block typing.
- Code field: each box is its own input with `aria-label="Digit {n}"`; auto-advance on entry, backspace to retreat.
- Password toggle: `<button type="button">` with `aria-pressed` reflecting visibility state.

---

## Rules

1. All colors via `theme.md` tokens — never primitives, never hard-coded hex.
2. `rem` units (base 16px). Heights are tokenized — never hard-code 44/36/28px.
3. Focus indicator uses `box-shadow`, not CSS `outline`.
4. Placeholder is never the only label — always pair with a visible Field label.
5. Error message and Error state are coupled — never render one without the other.
6. The Field wrapper supplies label semantics to TextInput; do not stack labels at both layers.

---

Studio maps below mirror **Button** docs: each `##` block has one **Property | Type | Token** table for the token editor and live preview overrides.

## TextInput shared chrome

Shared rules on `.input-field`: radius, internal gap, border weight (CSS `1px solid`), min width from spec.

| Property | Type | Token |
| ---------- | ---- | ----- |
| Corner radius | radius | --radius-sm |
| Internal row gap | spacing | --space-sm |

## TextInput heights & padding

Maps **S / M / L** from the style guide to **`sm` / `md` / `lg`** in code.

| Property | Type | Token |
| ---------- | ---- | ----- |
| Small height | sizing | --component-height-sm |
| Default height | sizing | --component-height-md |
| Large height | sizing | --component-height-lg |
| Horizontal padding (sm, md) | spacing | --space-sm |
| Horizontal padding (lg) | spacing | --space-md |

## TextInput states

Default chrome on the control; hover, focus (ring token), error, and disabled pair with **Field** error messaging.

| Property | Type | Token |
| ---------- | ---- | ----- |
| Default background | theme | --surface-lifted |
| Default border | theme | --outline-subdue |
| Hover border | theme | --outline-highlight |
| Focus background | theme | --surface-base |
| Focus border | theme | --accent-special-base |
| Focus ring (shadow) | theme | --outline-subdue |
| Error border | theme | --accent-error-subdue |
| Disabled background | theme | --surface-lifted |
| Disabled border | theme | --outline-subdue |

## TextInput text & icons

| Property | Type | Token |
| ---------- | ---- | ----- |
| Placeholder text | theme | --text-secondary |
| Value text | theme | --text-highlight |
| Leading/trailing icon | theme | --icon-secondary |

## TextInput typography

Inter via sans stack; matches **Font:** line in the style guide.

| Property | Type | Token |
| ---------- | ---- | ----- |
| Font family | typography | --font-sans |
| Font weight | typography | --font-regular |
| Font size | typography | --type-body-size |
| Line height | typography | --type-body-lh |

## Field layout

| Property | Type | Token |
| ---------- | ---- | ----- |
| Column gap | spacing | --space-sm |

## Field label row

| Property | Type | Token |
| ---------- | ---- | ----- |
| Inline gap | spacing | --space-sm |

## Label

| Property | Type | Token |
| ---------- | ---- | ----- |
| Font weight | typography | --font-medium |
| Font size | typography | --type-field-label-size |
| Text color | theme | --text-highlight |

## Required marker

| Property | Type | Token |
| ---------- | ---- | ----- |
| Text color | theme | --accent-error-base |

## Optional tag

| Property | Type | Token |
| ---------- | ---- | ----- |
| Font weight | typography | --font-regular |
| Font size | typography | --type-label-size |
| Text color | theme | --text-tertiary |

## Description

| Property | Type | Token |
| ---------- | ---- | ----- |
| Font weight | typography | --font-regular |
| Font size | typography | --type-label-size |
| Text color | theme | --text-tertiary |

## Error message

| Property | Type | Token |
| ---------- | ---- | ----- |
| Font weight | typography | --font-regular |
| Font size | typography | --type-label-size |
| Text color | theme | --text-error |

## Field inner heights & padding

Heights follow **TextInput**; padding rules match **L** vs **S/M**.

| Property | Type | Token |
| ---------- | ---- | ----- |
| Small height | sizing | --component-height-sm |
| Default height | sizing | --component-height-md |
| Large height | sizing | --component-height-lg |
| Horizontal padding (sm, md) | spacing | --space-sm |
| Horizontal padding (lg) | spacing | --space-md |

## Inner input base

| Property | Type | Token |
| ---------- | ---- | ----- |
| Row gap (internal) | spacing | --space-sm |
| Corner radius | radius | --radius-sm |
| Default border | theme | --outline-subdue |
| Background | theme | --surface-lifted |
| Value text | theme | --text-highlight |
| Font family | typography | --font-sans |
| Font size | typography | --type-body-size |

## Inner placeholder

| Property | Type | Token |
| ---------- | ---- | ----- |
| Placeholder text | theme | --text-secondary |

## Inner hover

| Property | Type | Token |
| ---------- | ---- | ----- |
| Hover border | theme | --outline-highlight |

## Inner focus

| Property | Type | Token |
| ---------- | ---- | ----- |
| Focus border | theme | --accent-special-base |
| Focus background | theme | --surface-base |
| Focus ring (shadow) | theme | --outline-subdue |

## Inner error border

| Property | Type | Token |
| ---------- | ---- | ----- |
| Error border | theme | --accent-error-subdue |

## Inner disabled

| Property | Type | Token |
| ---------- | ---- | ----- |
| Disabled background | theme | --surface-lifted |

## Field variant accents

Trailing controls (select, date, password), tel prefix strip, code grid, submittable row.

| Property | Type | Token |
| ---------- | ---- | ----- |
| Tel prefix background | theme | --surface-lifted |
| Tel prefix border | theme | --outline-subdue |
| Suffix / toggle icon size | sizing | --icon-md |
| Suffix / toggle icon color | theme | --icon-secondary |
| Code digit footprint (md ref) | sizing | --component-height-md |
| Code digit gap | spacing | --space-sm |
| Submittable gap | spacing | --space-sm |
