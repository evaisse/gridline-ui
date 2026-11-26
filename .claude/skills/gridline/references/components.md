# Which component for which need

Import from the layer barrels (`src/atoms`, `src/molecules`, `src/organisms`, `src/templates`) or the package
root. Full list and aliases from other libraries: `src/catalog/catalog.ts` (Storybook → **Catalogue**).

## Start with a template

| Screen | Template (`src/templates/…`) | Example page (`src/pages/`) |
|---|---|---|
| App with side nav | `AppShellTemplate` | `Workspace` |
| Analytics | `DashboardTemplate` (header, stats, charts, table) | `Dashboard` |
| Live status | `MonitoringTemplate` | `Monitoring` |
| Long report | `ReportTemplate` | `Report` |
| List + detail | `MasterDetailTemplate`, `InboxTemplate`, `QueueTemplate` | `Inbox`, `Tickets` |
| Board / calendar | `BoardTemplate`, `CalendarTemplate` | `Board`, `Calendar` |
| Chat / assistant | `ChatTemplate` | `Assistant` |
| Docs | `DocsTemplate` | `Documentation` |
| Settings / profile | `SettingsTemplate`, `ProfileTemplate` | `Settings`, `Profile` |
| Multi-step | `WizardTemplate`, `OnboardingTemplate` | `PublishWizard`, `Onboarding` |
| Catalogue | `ListingTemplate`, `SearchTemplate`, `IndexTemplate`, `ProductTemplate`, `CheckoutTemplate` | `Products`, `Search`, `Product`, `Checkout` |
| Marketing | `HomeTemplate`, `PricingTemplate`, `ArticleTemplate` | `Home`, `Pricing`, `Article` |
| Utility | `AuthTemplate`, `ErrorTemplate` | `SignIn`, `NotFound` |

Templates are stateless and expose named slots (`header`, `stats`, `charts`, `children`…).

## Layout

| Need | Use | Not |
|---|---|---|
| Page column with rails | `Frame` + `Section` (`pad`, `tone`) | a centred `div` with margin |
| Tiles sharing borders | `Grid` (`columns`, `framed`) + `Cell` (`pad`, `tone`, `span`) | flex + gap + bordered children |
| Side nav | `Sidebar*` organisms | a custom fixed panel |
| Split panes | `ResizableGroup` | |
| Simple stack | `Stack` (inside a cell only) | |

## Blocks

| Need | Use |
|---|---|
| Generic block with header/body/footer | `Card`, `CardHeader` (`eyebrow`, `title`, `description`, `action`), `CardContent`, `CardFooter` |
| Headline figure | `Stat` (`label`, `value`, `unit`, `prefix`, `note`, `tone`) in a `StatGroup`; add a `Ruler` or `Sparkline` as child |
| Static table | `Table` |
| Sortable / ranked / paged table | `DataTable` (`columns`, `ranked`, `highlightTop`, `pageSize`) |
| Hierarchy | `TreeView`, `TreeTable` |
| Key → value | `KeyValue`, `SpecSheet`, `PropertyGrid` |
| Chart | `ChartFrame` (`title`, `legend`, `toolbar`, `height`) wrapping `AreaChart`, `BarChart`, `LineChart`, `PieChart`, `ScatterPlot`, `ColumnChart`, `Heatmap`… |
| Empty state | `Empty` (use `.gl-dots` / `.gl-hatch` texture if decorative) |

## Small parts

| Need | Use | Note |
|---|---|---|
| Action | `Button` `variant="ruled"` (default) / `"solid"` (one per area) / `"ghost"` | always mono caps |
| Status word | `Tag tone dot` | ink text, toned border and square dot |
| Status in a sentence | `Status tone` (`hollow` for pending) | |
| Number | `Numeric` (`unit`, `prefix`, `variant="display"`) | tabular |
| Metadata label | `Label` (`size="xs"`, `tone="muted"`) | |
| Title | `Heading level size` (`md`, `lg`, `xl`, `2xl`) | serif 400 |
| Range position | `Ruler`, `Meter`, `Progress` | |
| Keyboard key | `Kbd` | |
| Segmented choice | `ToggleGroup` | selected item inverted |
| Tabs | `Tabs` + `TabPanels` | active tab inverted |
| Floating | `Popover`, `Tooltip`, `HoverCard`, `Dialog`, `Sheet`, `Drawer`, `DropdownMenu`, `Command` | all `.gl-pop` |
| Feedback | `Alert`, `Banner`, `Toaster`/`useToast`, `Result` | tone, never full-colour fill |
| Icons | `src/tokens/icons.tsx` | 16px, 1.25px stroke, square caps |

## Tones and series

- `tone`: `'neutral' | 'pos' | 'neg' | 'warn' | 'info'` (`Tone` type).
- Series: `ChartSeries { key, label, color?: 1…8 }`; colour with `seriesColor(series, index, alpha?)`.
  Assign in order; `--gl-data-8` (grey) for "other".
