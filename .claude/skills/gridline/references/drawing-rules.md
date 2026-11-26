# Gridline drawing rules, in detail

Derived from [`tokens.css`](../../../../src/tokens/tokens.css), [`base.css`](../../../../src/tokens/base.css),
[`overlay.css`](../../../../src/tokens/overlay.css) and the component CSS. When in doubt, the code wins.

## 1. The gridline

### 1.1 One hairline
- Every line is **1px**. Never 2px, never 0.5px.
- Two strengths, both derived from the tint:

  | Token | Value | Use |
  |---|---|---|
  | `--gl-rule` | tint at 14 % | **inner** rules: between rows, between cells, under a header |
  | `--gl-rule-strong` | tint at 32 % | **frame** rules: block outline, page regions, controls |

- Choice rule: *faint inside, strong on the perimeter.* A block has a strong outline; what subdivides it is faint.

### 1.2 Shared borders
- Cells **touch**. A single rule separates two neighbours.
- Never separate two blocks with a white `gap` and two borders. Butt them and let one rule divide them.
- Reference technique ([`Grid.css`](../../../../src/atoms/layout/Grid.css)): container `gap: 1px` and
  `overflow: hidden`; each cell paints its right and bottom rule into the gap with `box-shadow`; the container
  clips the excess at the edges.
- Lists: `border-bottom` on each item, removed on `:last-child`.
- Tab bars, button groups: `border-right` on each item, removed on the last.
- A block following another vertically sets `border-top: 0` (`.gl-tabs__panel`, `.gl-data-table__footer`).

### 1.3 No bare ground (rule 9)
- A framed block placed in a region fills it edge to edge and shares the region's rules: no margin around it,
  no double line. Text keeps the cell padding (`--gl-cell-y` / `--gl-cell-x`, 24px), capped by `--gl-measure`.
- Implemented by `.gl-region` in [`base.css`](../../../../src/tokens/base.css). The framed blocks it absorbs are
  listed in its selector; add a new framed component there.

### 1.4 The page frame
- A page is a `Frame`: `max-width: 1280px` bounded by **two continuous vertical rails** (strong `border-inline`).
- `Section`s stack with **no margin**; a strong `border-bottom` separates them.
- App shells (nav / main / aside) are **grid columns split by a strong rule**, not floating panels.
  Typical widths: nav 220–280px, aside 220–300px. Below 760px columns collapse and the vertical rule becomes
  a horizontal one.

### 1.5 Block anatomy
Header and footer in `surface-1`, body on paper, strong outline, faint inner rules. Paddings: header/footer
12px 16px, toolbar 8px 12px, body 16px.

## 2. Colour

### 2.1 One ink, one tint, one paper
| Role | Token |
|---|---|
| Ground | `--gl-paper` (white; `#0f1113` dark) |
| Text | `--gl-ink`, `--gl-ink-2` (66 %), `--gl-ink-3` (44 %) |
| Brand tint (RGB triplet) | `--gl-tint` (`28 52 84`, slate blue) |
| Surfaces | `--gl-surface-1/2/3` = tint at 4 / 8 / 14 % |

- **No separate grey scale.** Every surface and rule is the tint at an opacity; overriding `--gl-tint` re-themes all.
- `surface-1`: headers, footers, sidebars, chart plot area. `surface-2`: hover. `surface-3`: press, selected table row.
- Dark theme: `:root[data-theme='dark']`, same roles, inverted values.

### 2.2 Inversion selects
- Selected / active / checked / keyboard-highlighted = **solid inversion**: `--gl-invert-bg` + `--gl-invert-fg`.
- Applies to: active tab, highlighted menu item, checked checkbox, `solid` button, `invert` cell or section.
- Forbidden: glow, coloured halo, thick underline, accent border to mark selection.

### 2.3 Colour is data
- Saturated colour appears **only where it encodes a value**: status, change, chart series, rank.
- Semantic tones (RGB triplets): `--gl-pos`, `--gl-neg`, `--gl-warn`, `--gl-info`, applied with `.gl-tone--*`,
  which sets `--gl-tone`. Components read `rgb(var(--gl-tone) / α)`.
- Doses: background 6–8 %, border 30 %, mark 100 %. **Text stays ink** (a `neg` Tag has black text, red border and dot).
- Ranked rows: `pos` at 22 % / 14 % / 7 % for ranks 1 / 2 / 3.
- Series: `--gl-data-1…8`, assigned in order (`seriesColor()`).
- Chrome (buttons, nav, frames) is **never** coloured. No hard-coded colour in a component (ESLint).

## 3. Shape

- **Flat.** No drop shadow, no decorative gradient, no blur.
- **Radius ≤ 2px** (`--gl-radius`). Only the radio dot is round.
- **Marks are square**: status 8×8, tag dot 6×6, legend swatch 8×8, scatter point 8×8.
- **Overlays** stay flat: paper + strong rule + `outline: 4px` in `surface-2` (`.gl-pop`) — a mat, not a shadow.
  Backdrop: tint at 28 %.
- Sheets lose the border on the side that touches the screen edge.
- Textures, for empty or decorative cells only: `.gl-dots` (1px dot every 8px), `.gl-hatch` (−45°, 1px every
  6px), `Ruler` (1px tick every 4px).

## 4. Typography: three voices, three jobs

| Voice | Font | Job | Style |
|---|---|---|---|
| Title | Source Serif 4 (`--gl-font-display`) | headings, display figures | weight 400, `letter-spacing: -0.01em`, `text-wrap: balance` |
| Reading | Inter (`--gl-font-body`) | body text, cells, inputs | 13px, line-height 1.5 |
| Metadata | JetBrains Mono (`--gl-font-mono`) | labels, column heads, buttons, tags, legends, shortcuts, figures | UPPERCASE, 10–11px, `letter-spacing: 0.02–0.03em` |

- Scale: 10 / 11 / 13 / 16 / 19 / 24 / 36px. Nothing else.
- Titles are **never bold**: hierarchy comes from size and the serif.
- Buttons speak in mono caps, like a machine label.
- Figures: `tabular-nums`, right-aligned in tables (`.gl-table__num`); unit smaller and in `ink-3` (`Numeric`).
- A numbered label reads `01 · TITLE` (leading zero, middle dot).

## 5. Rhythm

| Measure | Value |
|---|---|
| Row, input, tab | **40px** (`--gl-row`) |
| Button, table head, menu item | **32px** (`--gl-row-sm`) |
| Small button / tag | 24px / 20px |
| Spacing | 4, 8, 12, 16, 24, 40, 64 (`--gl-space-1…7`) |

- Heights are **fixed**; content centres vertically.
- Horizontal padding: 12px controls, 16px cells and blocks, 24px tabs and sections.

## 6. Interaction states

| State | Rendering |
|---|---|
| Rest | paper, strong rule |
| Hover | `surface-2` (`surface-1` for a table row) |
| Press | `surface-3` |
| Selected / active | inversion |
| Keyboard focus | `outline: 1px solid var(--gl-ink); outline-offset: -1px` (drawn inside) |
| Disabled | `ink-3` text, `surface-1` ground, faint rule; no global opacity on buttons |
| Loading | `Skeleton`: `surface-1` + faint rule, opacity pulse |

Motion: 100–200ms, `ease-out`, translations of 2px at most; none under `prefers-reduced-motion`.

## 7. Charts

- Always inside a `ChartFrame` (block anatomy). **Plot area is `surface-1`.**
- Grid: `--gl-rule-strong`, dashed `1 4`. Cursor: 1px ink.
- Series lines 1.5px; dots radius 2–3.5px, no stroke.
- Area fill 14 % (35 % when stacked).
- Stacked bars and pie slices are split by a 1px **paper** line — shared borders applied to data.
- Legend and tooltip in mono caps; the tooltip is a mini table (`surface-1` head, rows split by `--gl-rule`).

## 8. Icons

16×16 box, **1.25px** stroke, **square** caps (`strokeLinecap="square"`), no fill, `currentColor`, simple geometry
([`icons.tsx`](../../../../src/tokens/icons.tsx)).

## 9. Known exceptions in the code

| Where | Deviation | Rule |
|---|---|---|
| Spreadsheet, TreeTable, Sources, Citation, ModelSelector, ImageCropper | 2px focus outline | one hairline |
| `.gl-radio__mark` | `border-radius: 50%` | radius ≤ 2px |
| `.gl-dialog--bottom::before` | 3px handle | one hairline |
| Chart tooltip `line` / `dashed` markers | 2px strokes | one hairline |

Do not copy these into new work. Either align them to 1px or record the exception as a rule (e.g. "a dense-grid
cell focus is 2px to stay visible on an inverted ground").
