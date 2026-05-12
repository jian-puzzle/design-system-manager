# Spacing

Eight T-shirt sizes from `xs` to `4xl`. Use them for `padding`, `margin`, and `gap`. Pixel values in components are a code-review smell.

| Token   | Value      | rem    | Typical use                          |
| ------- | ---------- | ------ | ------------------------------------ |
| `xs`    | `0.25rem`  | 0.25   | Tight inline gaps (icon ↔ label)    |
| `sm`    | `0.5rem`   | 0.5    | Default inline gap                   |
| `md`    | `0.75rem`  | 0.75   | Compact stacks, form rows            |
| `lg`    | `1rem`     | 1      | Default block gap                    |
| `xl`    | `1.25rem`  | 1.25   | Card inner padding                   |
| `2xl`   | `1.5rem`   | 1.5    | Section gaps                         |
| `3xl`   | `2rem`     | 2      | Page-level padding                   |
| `4xl`   | `3rem`     | 3      | Hero / first-screen breathing room   |

## Heuristic

> Need a value that isn't on the scale? You probably need to redesign the layout.
