# Color Scale

The complete primitive palette. No roles, no states, no usage — just the raw values. Every semantic token in `theme.md` resolves to one of these.

> Components must never reference scale tokens directly. Always go through `theme.md`.

---

## Hues

Each hue is defined by a single base value at step `500`. The other eight steps (`100`–`400` lighter, `600`–`900` darker) are **derived from the base** via `color-mix()`. Change a `500` value and the entire ramp recomputes — no manual updates to other steps required.

### Base values

| Token | Value |
|-------|-------|
| `--green-500` | `#50FAAB` |
| `--blue-500` | `#63C5FF` |
| `--yellow-500` | `#F7DB60` |
| `--orange-500` | `#FC7413` |
| `--red-500` | `#E7366C` |
| `--pink-500` | `#FF63EF` |
| `--purple-500` | `#C08FEE` |


### Derived steps

For any hue `H` in the table above, the derived steps are defined uniformly:

| Token | Definition |
|-------|------------|
| `--H-100` | `color-mix(in srgb, var(--H-500) 20%, white)` |
| `--H-200` | `color-mix(in srgb, var(--H-500) 40%, white)` |
| `--H-300` | `color-mix(in srgb, var(--H-500) 60%, white)` |
| `--H-400` | `color-mix(in srgb, var(--H-500) 80%, white)` |
| `--H-500` | (base) |
| `--H-600` | `color-mix(in srgb, var(--H-500) 80%, black)` |
| `--H-700` | `color-mix(in srgb, var(--H-500) 60%, black)` |
| `--H-800` | `color-mix(in srgb, var(--H-500) 40%, black)` |
| `--H-900` | `color-mix(in srgb, var(--H-500) 20%, black)` |

---

## Black

Solid black plus an alpha ramp. Convention: **label ÷ 10 = percent**. So `--black-900` is 90%, `--black-25` is 2.5%.

| Token | Value |
|-------|-------|
| `--black` | `#000000` |
| `--black-900` | `rgb(0 0 0 / 0.90)` |
| `--black-800` | `rgb(0 0 0 / 0.80)` |
| `--black-700` | `rgb(0 0 0 / 0.70)` |
| `--black-600` | `rgb(0 0 0 / 0.60)` |
| `--black-500` | `rgb(0 0 0 / 0.50)` |
| `--black-400` | `rgb(0 0 0 / 0.40)` |
| `--black-300` | `rgb(0 0 0 / 0.30)` |
| `--black-200` | `rgb(0 0 0 / 0.20)` |
| `--black-100` | `rgb(0 0 0 / 0.10)` |
| `--black-50` | `rgb(0 0 0 / 0.05)` |
| `--black-25` | `rgb(0 0 0 / 0.025)` |

## White

Solid white plus an alpha ramp. Same `label ÷ 10 = percent` convention.

| Token | Value |
|-------|-------|
| `--white` | `#FFFFFF` |
| `--white-900` | `rgb(255 255 255 / 0.90)` |
| `--white-800` | `rgb(255 255 255 / 0.80)` |
| `--white-700` | `rgb(255 255 255 / 0.70)` |
| `--white-600` | `rgb(255 255 255 / 0.60)` |
| `--white-500` | `rgb(255 255 255 / 0.50)` |
| `--white-400` | `rgb(255 255 255 / 0.40)` |
| `--white-300` | `rgb(255 255 255 / 0.30)` |
| `--white-200` | `rgb(255 255 255 / 0.20)` |
| `--white-100` | `rgb(255 255 255 / 0.10)` |
| `--white-50` | `rgb(255 255 255 / 0.05)` |
| `--white-25` | `rgb(255 255 255 / 0.025)` |

---

## Neutral

Tinted dark surface values used for the dark-theme app background. Not a full ramp — just two opaque values.

| Token | Value |
|-------|-------|
| `--neutral` | `#121221` |
| `--neutral-subdue` | `#171629` |

---

## Rules

1. The scale is the only place hex and rgba values live. Every other file in the system references these tokens by name.
2. Never reference scale tokens from components or features. They exist solely to back semantic tokens in `theme.md`.
3. Derived values — hover overlays, pressed overlays, shadow recipes, mode mappings, pre-composited surfaces — do not belong here. Define them in `theme.md`.
4. Extending the scale (a new hue, a new step) is a deliberate design decision. Do not add a step just because a single component wants a one-off value.
