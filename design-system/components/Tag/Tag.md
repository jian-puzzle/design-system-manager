# Tags

Compact pill-shaped labels used to categorise, filter, or surface metadata. Three families: **Default**, **Status**, and **Special**.

All tags: `border-radius: --radius-full`, `display: inline-flex; align-items: center; white-space: nowrap`. Font: Inter.

---

## Sizes

| Size | Height | Padding (h / v) | Gap | Label Size | Available In |
|------|--------|------------------|-----|------------|--------------|
| S (20) | `1.25rem` | `--space-sm` / `0.125rem` | `--space-xs` | `--type-label-size` | All |
| M (28) | `--component-height-sm` | `--space-sm` / `--space-xs` | `0.375rem` to `--space-sm` | `--type-label-size` to `--type-body-size` | All |
| L (36) | `--component-height-md` | `--space-md` / `--space-xs` | `--space-xs` | `--type-label-size` | Monetization only |

---

## 1. Default Tag

**Anatomy:** `[ Status Dot? · Icon? · Prefix? · Label · Dismiss? ]`

| Prop | Type | Default |
|------|------|---------|
| `size` | `S (20)` \| `M (28)` | `S (20)` |
| `state` | `Default` \| `Hover` \| `Focus` | `Default` |
| `label` | `string` | `"Tag label"` |
| `dismissible` | `boolean` | `true` |
| `hasIcon` | `boolean` | `true` |
| `hasPrefix` | `boolean` | `false` |
| `isStatus` | `boolean` | `false` |

**States**

| State | Background | Label Color |
|-------|-----------|-------------|
| Default | `--outline-most-subdue` | `--text-primary` |
| Hover | `--outline-subdue` | `--text-highlight` |
| Focus | `--outline-more-subdue` + `box-shadow: 0 0 0 1px var(--accent-special-base)` | `--text-highlight` |

Prefix text: `--text-secondary`. Status dot: `0.3125rem` (S) / `0.375rem` (M). Icon: `--icon-sm` in `0.875rem` container. Dismiss icon: `0.875rem` in `--space-sm` container.

---

## 2. Status Tag

**Anatomy:** `[ Status Dot · Label · Right Accessory? ]`

Read-only. Always shows a colored `0.375rem` dot.

| Prop | Type | Default |
|------|------|---------|
| `size` | `S (20)` \| `M (28)` | `S (20)` |
| `type` | `Positive` \| `Info` \| `Warning` \| `Error` \| `Neutral` | `Positive` |
| `label` | `string` | `"Status"` |
| `hasRightAccessory` | `boolean` | `false` |

**Dot Colors:** Positive `--accent-positive-base` · Info `--accent-info-base` · Warning `--accent-warning-base` · Error `--accent-error-base` · Neutral `--text-tertiary`

Background: `--outline-most-subdue`. Border: `1px solid var(--outline-subdue)`. Label: `--text-highlight`.

---

## 3. Special Tag

**Anatomy:** `[ Icon? · Label ]`

Outline-only tags for lifecycle or monetization badges. No background fill.

| Prop | Type | Default |
|------|------|---------|
| `size` | `S (20)` \| `M (28)` \| `L (36)` | `S (20)` |
| `type` | `Alpha` \| `Beta` \| `Monetization` | `Alpha` |
| `label` | `string` | `"Tag label"` |
| `hasIcon` | `boolean` | `false` |

**Type Styles**

| Type | Border | Label Color |
|------|--------|-------------|
| Alpha | `--accent-special-base` | `--text-highlight` |
| Beta | `--accent-info-base` | `--accent-info-highlight` |
| Monetization | `--accent-monetize-base` | `--accent-monetize-base` |

> Accent tokens already encode mode-aware values (see `theme.md`). Use `-base` for borders that should match brand intensity in both modes, or step to `-subdue` / `-more-subdue` if a tag's surface needs softer contrast on the light theme.

---

## Rules

1. Pill shape — always `border-radius: --radius-full`.
2. Use CSS custom properties for all colors.
3. Use `rem` units (base `16px`).
4. Icons use `currentColor`.
5. Dismissible tags must have `aria-label="Remove {label}"` on the close button.
6. Do not rely on dot color alone — always pair with text.

---

Studio maps: **Property | Type | Token** tables for the token editor.

## Tag · default

| Property | Type | Token |
| ---------- | ---- | ----- |
| Background | theme | --outline-most-subdue |
| Label default | theme | --text-primary |
| Label hover | theme | --text-highlight |

## Tag · status

| Property | Type | Token |
| ---------- | ---- | ----- |
| Border | theme | --outline-subdue |
| Label | theme | --text-highlight |

## Tag · special outline

| Property | Type | Token |
| ---------- | ---- | ----- |
| Alpha border | theme | --accent-special-base |
| Beta border | theme | --accent-info-base |
