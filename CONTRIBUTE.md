# Proposing a component

Use this guide to draft a GitHub issue for a reusable Gridline UI component. Describe the user task, the component’s behaviour, and what a reviewer should be able to verify in Storybook.

## Check what already exists

1. Search [open and closed issues](https://github.com/evaisse/gridline-ui/issues?q=is%3Aissue), the [component catalogue](src/catalog/catalog.ts), the [planned backlog](src/catalog/BACKLOG.md), and [Storybook](https://evaisse.github.io/gridline-ui/). Search by the job the component does, its likely name, and names used by other libraries. If a matching issue exists, refer to it. If the component is already planned, use the catalogue name and link to its entry.
2. Decide whether the request is a new component, a change to an existing component, or an example that composes existing pieces. Propose a new component when the behaviour or reusable structure has a distinct purpose. A different appearance usually fits a `variant`. A new arrangement of existing components usually fits a story. For example, putting `FilterPanel` in a mobile `Sheet` is a responsive composition of existing components.
3. Suggest a PascalCase noun, a layer, and an existing category. An atom does one job, a molecule combines a few elements into a control, an organism is a self-contained block, and a template lays out page regions with named slots. A page is a Storybook example. Mark uncertain names or placement as proposals. [Naming and organisation](src/catalog/ORGANISATION.md) · [Component selection guide](.claude/skills/gridline/references/components.md)

## Issue template

**Title format** · `Add <ComponentName> for <user task>`

```markdown
## Use case
Who needs this, what are they trying to do, and on which screen?
Give one concrete example with sample content or values.

## Fit in Gridline UI
- Proposed name, layer, category, and useful aliases or tags.
- Closest existing components or planned entries, with links. Explain what you
  would reuse and which behaviour or structure still needs a component.

## Behaviour and layout
- Describe the main parts in reading order. Name the content and actions in
  each region and where shared rules separate cells or regions.
- Describe the default state, the primary action, and what changes when the
  user takes it. Include other states only when relevant, such as selected,
  empty, loading, error, disabled, or overflow.
- Describe what changes at narrow widths. Cover keyboard operation, focus,
  accessible labels or state, and touch where they affect the interaction.
- If callers supply data or own state, describe what goes in and what changes
  are reported. Include motion and its reduced-motion behaviour if relevant.

## Storybook acceptance criteria
- [ ] The default story shows <representative data and expected result>.
- [ ] When <user action or state>, <observable result>.
- [ ] At <relevant narrow width or input method>, <observable result>.

## References and open questions
- <Related issue, Storybook story, source file, or external example>
- <Unresolved design choice and what would settle it, if applicable>
```

Keep the ticket focused on the outcome. Use the [Gridline drawing rules](.claude/skills/gridline/references/drawing-rules.md) to describe hierarchy, states, and separators in project terms. A reference link should say which behaviour or layout it illustrates. For an interactive component, name the action and the result rather than asking for “keyboard support”. For example, “Pressing Escape closes the picker and returns focus to its trigger without changing the value.”
