# Tabs & Segmented Control

**Tabs** use a bottom-border underline along a content edge. **Segmented Control** uses a filled-pill background and is self-contained.

---

## Tabs

Font: Inter `--font-regular`, `--type-body-size` (L) / `--type-label-size` (S). Icon: `--icon-md` (L) / `--icon-md` (S, scaled down via container). Gap: `--space-sm`. Padding: `--space-xs` top, `--space-sm` bottom.

### Sizes

| Size | Height | Active Border |
|------|--------|---------------|
| L | `3.75rem` | `--space-xs` solid |
| S | `--component-height-md` | `0.125rem` solid |

### States

| State | Selected | Text | Border |
|-------|----------|------|--------|
| Default | No | `--text-primary` | `transparent` |
| Hover | No | `--text-highlight` | `transparent` |
| Disabled | No | `--text-tertiary` | `transparent` |
| Active | Yes | `--text-highlight` | `--outline-most-highlight` |

Bottom border is always rendered (transparent when inactive) to prevent layout shift. Transition: `150ms ease`. The active underline already resolves to maximum contrast (`--outline-most-highlight` = white in dark mode, black in light mode), so there is no separate active+hover state.

### Container

```
display: flex;
align-items: stretch;
border-bottom: 1px solid var(--outline-most-subdue);
```

### Accessibility

Parent: `role="tablist"`. Items: `role="tab"`, `aria-selected`. Keyboard: `ArrowLeft`/`ArrowRight` + `Enter`/`Space`.

---

## Segmented Control

Font: Inter `--font-regular`, `--type-body-size`. Icon: `--icon-md`. Gap: `--space-sm`. Padding: `--space-md` horizontal, `--space-xs` vertical. Border radius: `--radius-sm`.

### States — Unselected

| State | Background | Text |
|-------|------------|------|
| Default | `transparent` | `--text-primary` |
| Hover | `--outline-more-subdue` | `--text-primary` |
| Pressed | `--outline-subdue` | `--text-primary` |
| Disabled | `transparent` | `--text-secondary`, icon opacity `0.4` |

### States — Selected

| State | Background | Text |
|-------|------------|------|
| Default | `--outline-subdue` | `--text-highlight` |
| Hover | `--outline-subdue` | `--text-highlight` |
| Pressed | `--outline-subdue` | `--text-highlight` |

Disabled + Selected is not a valid combination. Transition: `150ms ease`.

### Container

```
display: inline-flex;
padding: var(--space-xs);
border-radius: var(--radius-md);
background: var(--surface-base);
```

### Accessibility

Parent: `role="radiogroup"`. Items: `role="radio"`, `aria-checked`. Keyboard: `ArrowLeft`/`ArrowRight` + `Enter`/`Space`.

---

## Rules

1. All colors as CSS custom properties — no hard-coded hex in components.
2. Use `rem` units (base `16px`).
3. Icons use `currentColor`.
4. One selected item per group (mutually exclusive).

---

Studio maps: **Property | Type | Token** tables for the token editor.

## Tabs · underline rail

| Property | Type | Token |
| ---------- | ---- | ----- |
| Bottom border | theme | --outline-most-subdue |
| Active underline | theme | --outline-most-highlight |

## Tabs · tab label

| Property | Type | Token |
| ---------- | ---- | ----- |
| Default text | theme | --text-primary |
| Hover text | theme | --text-highlight |
| Disabled text | theme | --text-tertiary |

## Segmented · container

| Property | Type | Token |
| ---------- | ---- | ----- |
| Background | theme | --surface-base |
| Padding | spacing | --space-xs |
| Radius | radius | --radius-md |

## Segmented · pill

| Property | Type | Token |
| ---------- | ---- | ----- |
| Selected background | theme | --outline-subdue |
| Selected text | theme | --text-highlight |
