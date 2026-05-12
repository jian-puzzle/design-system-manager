# Accordion (experiment)

Alternate **Accordion** documentation aligned with Figma **Accordion Item** ([11553:13670](https://www.figma.com/design/iCdbLR4BUS0OI4fPD5kbTh/Jigsaw-2--Official-?node-id=11553-13670&m=dev)) and the expanded matrix ([11556:576](https://www.figma.com/design/iCdbLR4BUS0OI4fPD5kbTh/Jigsaw-2--Official-?node-id=11556-576&m=dev)). The live component is `Accordion` from `Accordion.tsx` / `ds.css`.

**Also see:** [Widget / outlined stack — 11556:375](https://www.figma.com/design/iCdbLR4BUS0OI4fPD5kbTh/Jigsaw-2--Official-?node-id=11556-375&m=dev) · [Colors / surfaces — 11556:377](https://www.figma.com/design/iCdbLR4BUS0OI4fPD5kbTh/Jigsaw-2--Official-?node-id=11556-377&m=dev)

Use **Settings → Figma** in the app for API access; do not paste personal access tokens into markdown or source files.

---

## WYSIWYG preview

The studio shows a **filtered grid** of single-item accordions (every combination of the filters you pick, or all **8** when every filter is “All”).

- **Theme:** Dark or light surface for the preview stage (not a row in the tables below unless you add a **Theme** section).
- **Style:** **Filled** = unified grouped shell (`filled`) with **no stroke** on the shell — only the fill token. **Outlined** = separate bordered rows (`filled={false}`, transparent colors).
- **Leading icon:** Sparkle before **Title** on or off.
- **State:** **Open** vs **Closed** initial expand (`defaultOpen`). There is **no divider line under the title** when open; the body follows the trigger with padding only ([11556:576](https://www.figma.com/design/iCdbLR4BUS0OI4fPD5kbTh/Jigsaw-2--Official-?node-id=11556-576&m=dev)).

---

## Style

| Property | Type | Token |
| ---------- | ---- | ----- |
| Filled unified shell fill | theme | --outline-more-subdue |
| Outlined row border | theme | --outline-base |

The **filled** shell has **no stroke** in Figma (no `border` on `.accordion--unified-filled`).

---

## Leading icon

| Property | Type | Token |
| ---------- | ---- | ----- |
| Sparkle glyph color | theme | --icon-secondary |

---

## State

| Property | Type | Token |
| ---------- | ---- | ----- |
| Expanded body background | theme | --surface-lifted |

---

## Chevron

| Property | Type | Token |
| ---------- | ---- | ----- |
| Chevron glyph color | theme | --icon-secondary |

---

## Container

| Property | Type | Token |
| ---------- | ---- | ----- |
| Column gap | spacing | --space-md |
| Item corner radius | radius | --radius-sm |
| Outlined border | theme | --outline-base |
| Filled group shell background | theme | --outline-more-subdue |
| Page list hairline | theme | --outline-most-subdue |

---

## Title row

| Property | Type | Token |
| ---------- | ---- | ----- |
| Title color | theme | --text-highlight |
| Title size | typography | --type-body-size |
| Row horizontal padding | spacing | --space-lg |
| Row vertical padding | spacing | --space-md |
| Row gap | spacing | --space-sm |

---

## Content area

| Property | Type | Token |
| ---------- | ---- | ----- |
| Body text color | theme | --text-secondary |
| Body horizontal padding | spacing | --space-lg |
| Body bottom padding | spacing | --space-md |

---

## Accessibility

Same as **Accordion**: button trigger, `aria-expanded`, single-expand behavior.

## Implementation rules

1. Tokens reference `theme.md` / scale JSON — no raw hex in component docs.
2. Optional props: `showLeadingIcon`, `filled`, `filledTone`, `level`, `colors`, `defaultOpen`, `showChevron`.
