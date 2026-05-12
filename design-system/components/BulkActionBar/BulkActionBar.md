# Puzzle Design System – Bulk Action Bar

Floating toolbar anchored bottom-center of the viewport when ≥ 1 table row is selected. Font: Inter `--font-medium` for buttons, `--font-regular` for menu items. Transition: `opacity 150ms ease, transform 150ms ease`.

## Container

| Property | Value |
|----------|-------|
| Background | `--surface-base` |
| Border | `1px solid --outline-subdue` |
| Radius | `--radius-lg` |
| Padding | `--space-lg` |
| Shadow | `0 4px 48px var(--outline-subdue)` |
| Layout | `inline-flex`, `align-items: center`, `gap: --space-lg` between action group and close button |

## Anatomy

```
[ {n} Selected ▾ ]  [ Icon+Text … ]  [ Primary ]  [ 🗑 ]  │  [ × ]
```

**Action group** (gap `--space-sm`): selection toggle → text actions → primary action → icon-only destructive.
**Close** (icon-only tertiary): always rightmost, separated by `--space-lg`.

## Buttons

All buttons use size Default (`--component-height-md`) per `buttons-tokenized.md`.

| Slot | Variant | Content |
|------|---------|---------|
| Selection toggle | Tertiary (`--outline-most-subdue`) | `{n} Selected` + chevron-down (right icon) |
| Text actions | Secondary | Leading icon + label (e.g. Update, Unfinalize) |
| Primary action | Primary | Leading icon + label (e.g. Finalize) |
| Destructive | Destructive secondary, icon-only | Trash icon |
| Close | Tertiary, icon-only | × icon |

## Selection Dropdown

Opens above the selection toggle, left-aligned.

| Property | Value |
|----------|-------|
| Background | `--surface-base` |
| Border | `0.5px solid --outline-base` |
| Radius | `--radius-sm` |
| Shadow | `0 24px 24px rgba(18,23,24,0.35)` |
| Item padding | `--space-sm` horizontal, `--space-xs` vertical |
| Item height | `--component-height-sm` |
| Item radius | `--radius-sm` |

| Item type | Font | Color |
|-----------|------|-------|
| Section header | `--type-label-size`, `--font-medium` | `--text-tertiary` |
| Option | `--type-body-size`, `--font-regular` | `--text-primary` |
| Option (active) | same | `--text-highlight`, bg `--outline-subdue` |

## Behavior

1. Appears on row selection (fade + slide up). Dismisses on deselect or close.
2. Dropdown switches scope between "displayed" and "all matching" rows.
3. Actions apply to current selection scope.

## Rules

1. All colors via CSS custom properties — never hard-code.
2. `rem` units (base 16px). Import Inter (`wght@400;500;600`).
3. Buttons follow `buttons-tokenized.md` — no duplicated button styles.

---

Studio maps: **Property | Type | Token** tables for the token editor.

## Bulk action · shell

| Property | Type | Token |
| ---------- | ---- | ----- |
| Background | theme | --surface-base |
| Border | theme | --outline-subdue |
| Corner radius | radius | --radius-lg |
| Padding | spacing | --space-lg |
| Shadow | theme | --outline-subdue |

## Bulk action · layout

| Property | Type | Token |
| ---------- | ---- | ----- |
| Row gap | spacing | --space-lg |
| Action group gap | spacing | --space-sm |

## Bulk action · dropdown

| Property | Type | Token |
| ---------- | ---- | ----- |
| Dropdown background | theme | --surface-base |
| Dropdown border | theme | --outline-base |
| Item active background | theme | --outline-subdue |
