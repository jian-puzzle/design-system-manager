# Title Bar

Header bar at the top of the Main Container and Side Panel. Displays a title with optional navigation and window controls.

---

## Anatomy

```
TitleBar ── [Back?] [Title]  ⟷  [Info?] [Minimize?] [Expand?] [Close?]
```

---

## Variants

| Variant | Back | Info | Minimize | Expand | Close |
|---------|------|------|----------|--------|-------|
| Title only | — | — | — | — | — |
| With close | — | — | — | — | ✓ |
| With minimize + expand + close | — | — | ✓ | ✓ | ✓ |
| With back | ✓ | — | — | — | — |
| With back + close | ✓ | — | — | — | ✓ |
| With back + icon + expand + close | ✓ | ✓ | — | ✓ | ✓ |
| Full — all controls | ✓ | ✓ | ✓ | ✓ | ✓ |

Right-group order is always: Info → Minimize → Expand → Close. Omitted slots are not rendered.

---

## Container

| Property | Value |
|----------|-------|
| Height | `3.25rem` (52px) |
| Padding (sides) | `--space-lg` |
| Gap | `--space-sm` |
| Background | `--surface-base` |
| Border bottom | `1px solid var(--outline-most-subdue)` |
| Top radius | Matches parent panel radius |

---

## Title

Inter `--font-medium`, `--type-title-size`, `--text-primary`. `white-space: nowrap; overflow: hidden; text-overflow: ellipsis`.

---

## Icon Buttons

Ghost variant, icon-only, square `--component-height-sm` × `--component-height-sm`, `--radius-sm`, icon `--icon-md`.

| State | Background | Foreground |
|-------|------------|------------|
| Rest | `transparent` | `--text-secondary` |
| Hover | `--surface-lifted` | `--text-primary` |
| Pressed | `--surface-base` | `--text-primary` |

Transition: `background-color 150ms ease`. All icon-only buttons require `aria-label` and tooltip.

---

## Rules

1. All colors via CSS custom properties — no hard-coded hex.
2. Use `rem` units (base 16px).
3. Icons use `currentColor`.
4. Height is fixed — do not vary per variant.

---

Studio maps: **Property | Type | Token** tables for the token editor.

## Title bar · chrome

| Property | Type | Token |
| ---------- | ---- | ----- |
| Background | theme | --surface-base |
| Border bottom | theme | --outline-most-subdue |
| Horizontal padding | spacing | --space-lg |

## Title bar · title

| Property | Type | Token |
| ---------- | ---- | ----- |
| Font weight | typography | --font-medium |
| Font size | typography | --type-title-size |
| Text color | theme | --text-primary |

## Title bar · icon button

| Property | Type | Token |
| ---------- | ---- | ----- |
| Rest icon | theme | --text-secondary |
| Hover icon | theme | --text-primary |
