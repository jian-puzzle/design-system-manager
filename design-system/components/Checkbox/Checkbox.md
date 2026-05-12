# Puzzle Design System – Checkbox

Selection control for **binary** and **multi-option** lists. Supports **unchecked**, **checked**, and **indeterminate** (minus glyph). The studio WYSIWYG uses **`Checkbox`** from **`Checkbox.tsx`** with a native **`<input type="checkbox">`** (visually hidden); `input.indeterminate` is synced when **`indeterminate`** is true and **`checked`** is false. Chrome is in **`ds.css`** (`.check-control`, `.checkbox-row`). Token tables below drive scoped preview overrides.

## Row layout

| Property | Type | Token |
| ---------- | ---- | ----- |
| Row gap | spacing | --space-sm |

## Control (unchecked)

| Property | Type | Token |
| ---------- | ---- | ----- |
| Border | theme | --outline-highlight |

## Control (selected)

| Property | Type | Token |
| ---------- | ---- | ----- |
| Fill | theme | --outline-most-highlight |
| Border | theme | --outline-most-highlight |
| Glyph | theme | --surface-base |

## Focus

| Property | Type | Token |
| ---------- | ---- | ----- |
| Ring | theme | --outline-base |

## Error unchecked

| Property | Type | Token |
| ---------- | ---- | ----- |
| Border | theme | --outline-error |

## Error selected

| Property | Type | Token |
| ---------- | ---- | ----- |
| Fill | theme | --accent-error-base |
| Border | theme | --accent-error-base |
| Glyph | theme | --surface-base |

## Label

| Property | Type | Token |
| ---------- | ---- | ----- |
| Font weight | typography | --font-medium |
| Font size | typography | --type-body-size |
| Text color | theme | --text-primary |

## Error label

| Property | Type | Token |
| ---------- | ---- | ----- |
| Text color | theme | --text-error |

## Disabled label

| Property | Type | Token |
| ---------- | ---- | ----- |
| Text color | theme | --text-tertiary |

## Anatomy (reference)

| Slot | Spec |
| ---- | ---- |
| Control | `1.125rem` square, **`--radius-xs`**, `1px` border |
| Gap | **`--space-sm`** |
| Label | Inter **`--font-medium`**, **`--type-title-size`**, **`--text-primary`** |

The full **control + label** row is the click target.

## States (reference)

**Unchecked:** default / hover / pressed / focus / disabled / error use the border + background rules in **`ds.css`** (hover → **`--outline-more-highlight`**; pressed → border + **`--surface-lifted`** fill; focus ring **`0 0 0 2px var(--outline-base)`**).

**Checked / indeterminate:** solid **`--outline-most-highlight`** fill, glyph **`--surface-base`** (`currentColor` SVG). **Error** selected uses **`--accent-error-base`** fill per spec.

**Disabled:** row **`opacity: 0.4`**, **`cursor: not-allowed`** — hover, pressed, and focus are suppressed.

**Indeterminate** is a **visual** state only; the DOM property clears when the user commits a checked value. The underlying app model may still use a boolean or tri-state enum.

## Props

| Name | Type | Default |
| ---- | ---- | ------- |
| `checked` | `boolean` | `false` |
| `indeterminate` | `boolean` | `false` |
| `onChange` | `(checked: boolean) => void` | _(optional)_ |
| `label` | `string` | _(optional)_ |
| `disabled` | `boolean` | `false` |
| `state` | `'default' \| 'error'` | `'default'` |
| `id` | `string` | _(optional)_ |
| `className` | `string` | `''` |

## Accessibility

- Prefer a **native checkbox** (implemented here). Set **`element.indeterminate = true`** when showing the minus state (handled inside the component).
- Always pair with a **`<label>`** (or **`aria-label`** on the input when the label is visually hidden).
- **Error:** **`aria-invalid="true"`** when **`state="error"`**; wire **`aria-describedby`** to an error message in real forms.
- **Space** toggles the native control.

## Implementation rules

1. All colors via CSS custom properties from **`theme`** — never hard-code hex in component CSS.
2. Use **`rem`** (base **16px**). Glyphs use **`currentColor`**.
3. Default selected fill is **`--outline-most-highlight`**; glyph **`--surface-base`** — that inversion is the default contract; **error** selected uses **`--accent-error-base`**.
4. **Disabled** suppresses hover, pressed, and focus affordances.
5. **Indeterminate** is visual-only for the minus; keep **`checked={false}`** while indeterminate is true.
