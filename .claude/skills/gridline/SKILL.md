---
name: gridline
description: The Gridline UI design system — its gridline drawing principle, tokens, component choice and review rules. Use whenever you design, build, restyle or review any screen, component, chart, template or CSS in this repository, or produce a mock-up "in the Gridline style". Also use to answer questions about how Gridline looks or why.
---

# Gridline

Gridline draws an interface the way a **printed technical sheet** is drawn: one sheet of paper, one ink, one tint,
and a grid of **1px hairlines** that cuts the space into cells. Structure comes from rules, never from shadows,
floating cards or white gaps. Think spreadsheet, instrument panel, spec sheet, architect's plan.

Everything below follows from that sentence. When a case is not covered, ask: *"How would this look ruled on
graph paper with one pen?"*

## The principle: the gridline

1. **One hairline.** Every line is 1px. Two strengths only, both the tint at an opacity:
   `--gl-rule` (14 %) **inside** a block, `--gl-rule-strong` (32 %) on its **perimeter** and between page regions.
2. **Shared borders.** Neighbours touch. One rule separates two cells: no gap + two borders, no double line.
   The second of two stacked blocks drops its `border-top`; the last item of a list drops its `border-bottom`.
3. **No bare ground.** A block sits in a cell that touches its frame. Padding belongs to the cell, never to a
   margin around a box. Put content in a `.gl-region` (see `src/tokens/base.css`): a framed block placed
   directly in it fills the region edge to edge and shares its rules; text keeps the 24px cell padding.
4. **The page is a Frame.** Two continuous vertical rails (`Frame`, max 1280px); `Section`s stack between them
   with no margin, separated by a strong rule. App shells are grid columns split by strong rules.

The canonical block anatomy (Card, Dialog, ChartFrame, Table…):

```
┌─ strong rule, paper ──────────┐
│ header        surface-1       │ 12px 16px
├─ rule ────────────────────────┤
│ toolbar       surface-1       │ optional, 8px 12px
├─ rule ────────────────────────┤
│ body          paper           │ 16px
├─ rule ────────────────────────┤
│ footer        surface-1       │ 12px 16px
└───────────────────────────────┘
```

## The other rules

5. **Flat.** No shadow, no gradient, radius ≤ 2px (`--gl-radius`). Marks are square (status 8×8, tag dot 6×6).
   Overlays are paper + strong rule + a 4px `surface-2` outline mat (`.gl-pop`), not a shadow.
6. **One tint.** No grey scale: surfaces are the tint at 4 / 8 / 14 % (`--gl-surface-1/2/3`). Re-theme by
   overriding `--gl-tint` (an `R G B` triplet).
7. **Inversion selects.** Selected / active / checked / highlighted = solid `--gl-invert-bg` with
   `--gl-invert-fg`. Hover = `surface-2`, press = `surface-3`. Never a glow, accent border or underline.
8. **Colour is data.** Saturated colour only where it encodes a value: `.gl-tone--pos|neg|warn|info` and
   `--gl-data-1…8` for series. Text stays ink; the tone goes on the border (30 %), background (6–8 %) and mark (100 %).
   Chrome (buttons, nav, frames) is never coloured.
9. **Three voices.** Serif (`--gl-font-display`, weight 400, never bold) for titles; sans (`--gl-font-body`, 13px)
   for reading; **UPPERCASE mono** (`--gl-font-mono`, 10–11px, +0.02em) for labels, column heads, buttons, tags,
   legends and figures. Numbers are `tabular-nums`, right-aligned in tables.
10. **Fixed rhythm.** Rows 40px (`--gl-row`), controls 32px (`--gl-row-sm`), small 24px, tag 20px.
    Spacing only from `--gl-space-1…7` = 4, 8, 12, 16, 24, 40, 64.

Focus is `outline: 1px solid var(--gl-ink); outline-offset: -1px` (drawn inside). Motion 100–200ms ease-out,
off under `prefers-reduced-motion`. Textures `.gl-dots` / `.gl-hatch` only on empty or decorative cells.

## Workflow

### Building a screen
1. **Start from a template** in `src/templates/` (see [components.md](references/components.md)); fill its slots.
2. Otherwise lay out a `Frame` + `Section`s, or a shell grid; cut regions with strong rules.
3. Fill regions with ready blocks (`Card`, `ChartFrame`, `DataTable`, `StatGroup`…). Use `Grid` + `Cell`
   for any free tiling: it implements shared borders for you.
4. Typeset: `Heading` (serif), `Text` (sans), `Label` (mono caps), `Numeric` (figures).
5. Encode state with `tone` props (`Tag`, `Stat`, `Status`), never with ad-hoc colours.
6. Run the checklist below.

### Writing a component
- Pick the layer (`atoms → molecules → organisms → templates → pages`) and category; add it to
  `src/catalog/catalog.ts`, then `npm run catalog`. Rules: [`src/catalog/ORGANISATION.md`](../../../src/catalog/ORGANISATION.md).
- One `.tsx` + one `.css` + one `.stories.tsx`; classes `gl-<name>`, `gl-<name>__part`, `gl-<name>--variant`.
- Use only `--gl-*` tokens; hard-coded colours fail ESLint. Atoms and templates are stateless.
- Dress headless parts (Radix, cmdk) with `styled(Component, 'gl-…')` from `src/utils/styled`.
- Reuse `.gl-pop`, `.gl-menu-item`, `.gl-menu-label`, `.gl-menu-sep` for any floating surface or menu.
- `npm run check` must pass, then `npm run build && npm run test:visual` (no new visual-lint finding).

### Drawing outside React (mock-up, SVG, slide, HTML artifact)
Copy the `:root` block of [`src/tokens/tokens.css`](../../../src/tokens/tokens.css) and apply the same rules.
For charts: plot area `surface-1`, grid `rule-strong` dashed `1 4`, series 1.5px, fills 14 %,
stacked parts split by a 1px paper line, legend in mono caps. Icons: 16px box, 1.25px stroke, square caps.

## Review checklist

- [ ] Every line is 1px; strong on perimeters, faint inside.
- [ ] No double border, no white gap standing in for a rule, no block floating in padding.
- [ ] No `box-shadow` for elevation, no gradient, radius ≤ 2px, square marks.
- [ ] Surfaces are `--gl-surface-*`, never a neutral grey.
- [ ] Selection is an inversion; hover/press are surfaces.
- [ ] Saturated colour only on data; text in ink.
- [ ] Titles serif 400; labels, buttons, heads, figures in mono caps; numbers tabular.
- [ ] Heights 40/32/24/20px; spacing in multiples of 4 from tokens.
- [ ] Only `--gl-*` tokens; `npm run check` and `npm run test:visual` pass.

The visual lint (`npm run test:visual`, README § Visual lint) checks double rules on screenshots, borders
wider than 1px, off-scale spacing and block alignment in a browser; read `visual-report/report.md` for the culprits.

Quick audit on CSS: `grep -rnE "box-shadow|gradient|border-radius: ?([3-9]|[1-9][0-9])|2px solid|#[0-9a-f]{3,6}" src --include=*.css`
(`box-shadow` is legitimate only for the 1px cell rules of `Grid`.)

### Reject on sight
Floating cards with shadow and margins · a bright "CTA" button · round, filled, saturated badges with white text ·
bold sans titles · `#f5f5f5`-style greys · 2px borders "for emphasis" · zones separated by whitespace only.

## References

- [references/drawing-rules.md](references/drawing-rules.md) — every rule in detail with token tables, states,
  charts, icons and the known exceptions in the code (read for any non-trivial design or review).
- [references/components.md](references/components.md) — which component or template for which need.
- Source of truth: `src/tokens/*.css`, `src/atoms/layout/Grid.css`, `src/tokens/overlay.css`, and Storybook
  (`npm run dev`, or <https://evaisse.github.io/gridline-ui/>).
