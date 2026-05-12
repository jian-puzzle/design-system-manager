# Table

Displays structured, tabular data. Built from three sub-components: `Th` (header row), `Tr` (data row), and `Td` (cell).

---

## Anatomy

```
Table
├── Th ──── [Spacer] [Checkbox] [Header ×N] [Button?] [Spacer]
├── Tr ──── [Spacer] [Checkbox] [Cell ×N]   [Icon?]   [Spacer]
├── Tr …
```

Every row starts and ends with a `Spacer` cell (`--space-md` gutter). A `Checkbox` cell always follows the left gutter.

---

## Td (Cell)

The atomic unit. Configured via its `type` prop.

### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `type` | See cell types below | `Spacer` | Content variant. |
| `state` | `Default` · `Hover` | `Default` | Visual state (hover applies to `Header` and `Switch`). |
| `cellValue` | `string` | `"Data"` | Text for `Data`, `Avatar`, `Brand` cells. |
| `heading` | `string` | `"Header"` | Label for `Header` cells. |
| `showText` | `boolean` | `true` | Show/hide text in `Data`, `Avatar`, `Brand` cells. |
| `icon` | `ReactNode \| null` | `null` | Custom icon for `Icon` cells. |

### Cell Types

| Type | Description |
|------|-------------|
| **Spacer** | `--space-md` empty gutter at row edges. |
| **Header** | Column heading (`--type-label-size`, `--font-medium`, `--text-tertiary`). On hover shows sort/filter icons. |
| **Checkbox** | Small checkbox (`size="S"`, no label). |
| **Data** | Single-line text with ellipsis overflow. |
| **Avatar** | `--icon-xl` avatar + text, `--space-sm` gap. |
| **Brand** | `--icon-xl` brand icon + text, `--space-sm` gap. |
| **Tag** | Status pill — dot + label in a rounded container. |
| **Input** | Inline dropdown/input (`--component-height-sm` height). |
| **Button** | Subtle inline button (`--component-height-sm` height). |
| **Switch** | Toggle control, no label. |
| **Icon** | Single `--icon-md` action icon. |
| **Branch** | `2.5rem` tree-hierarchy connector. |

---

## Th (Header Row)

Defines column structure. Always the first child of a Table.

| Prop | Type | Default |
|------|------|---------|
| `table` | `Transactions` · `MJEs` | `Transactions` |

**Header hover:** reveals sort/filter action icons beside the heading text.

---

## Tr (Data Row)

One row per data record. Must mirror `Th` column order.

| Prop | Type | Default |
|------|------|---------|
| `table` | `Transactions` · `MJEs` | `Transactions` |

**Row hover:** `--surface-lifted` background overlay + trailing action becomes visible.

---

## Layout

| Property | Value |
|----------|-------|
| Row height | `--space-4xl` |
| Cell horizontal padding | `--space-md` |
| Header vertical padding | `--space-sm` |
| Avatar/Brand icon ↔ text gap | `--space-sm` |
| Tag dot ↔ label gap | `0.375rem` |

### Column Width Strategies

| Strategy | CSS | Use for |
|----------|-----|---------|
| Fixed | `width: Nrem; flex-shrink: 0` | Short content (Date, Amount) |
| Flex | `flex: 1 0 0; min-width: Nrem` | Variable content (Description) |
| Constrained | `flex: 1 0 0; min-width: N; max-width: N` | Medium content (Category, Status) |

Numeric columns (Amount) are **right-aligned** via `justify-content: flex-end`.

---

## Typography

| Element | Weight | Size | Line Height | Color |
|---------|--------|------|-------------|-------|
| Header text | `--font-medium` | `--type-label-size` | `1` | `--text-tertiary` |
| Data text | `--font-regular` | `--type-body-size` | `--type-body-lh` | `--text-primary` |
| Tag label | `--font-regular` | `--type-body-size` | `--type-body-lh` | `--text-highlight` |
| Button label | `--font-medium` | `--type-body-size` | `1` | `--text-primary` |
| Input placeholder | `--font-regular` | `--type-body-size` | `--type-body-lh` | `--text-secondary` |

All data text: `overflow: hidden; text-overflow: ellipsis; white-space: nowrap`.

---

## Borders & Backgrounds

Every cell has `border-bottom: 1px solid var(--outline-most-subdue)`.

| Element | Value |
|---------|-------|
| Table background | Transparent (inherits surface) |
| Row hover | `--surface-lifted` |
| Row selected | `--surface-lifted` |
| Tag pill BG | `--outline-most-subdue` |
| Tag / Input border | `1px solid var(--outline-subdue)` |
| Inline button BG | `--outline-more-subdue` |

---

## Accessibility

- Use semantic `<table>`, `<thead>`, `<tbody>`, `<tr>`, `<th>`, `<td>` elements.
- Header cells: `scope="col"`. Sortable headers: `aria-sort`.
- Checkbox cells: `aria-label` (e.g., "Select all" / "Select row {id}").
- Icon-only buttons: `aria-label` + tooltip.

---

## Do's and Don'ts

**Do:** Always include `Spacer` gutters at row edges. Right-align numeric columns. Use `ellipsis` on all data text. Match `Tr` column order to `Th` exactly.

**Don't:** Omit gutter spacers. Mix cell types within a column across rows. Hard-code color hex values — use tokens. Use row heights other than `--space-4xl`.

---

Studio maps: **Property | Type | Token** tables for the token editor.

## Table · layout

| Property | Type | Token |
| ---------- | ---- | ----- |
| Row min height | sizing | --space-4xl |
| Cell horizontal padding | spacing | --space-md |
| Spacer gutter | spacing | --space-md |

## Table · typography

| Property | Type | Token |
| ---------- | ---- | ----- |
| Header text | theme | --text-tertiary |
| Data text | theme | --text-primary |

## Table · chrome

| Property | Type | Token |
| ---------- | ---- | ----- |
| Cell border | theme | --outline-most-subdue |
| Row hover | theme | --surface-lifted |
