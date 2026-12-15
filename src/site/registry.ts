// Every page of the site: what it shows, where its guidance comes from (the docs of @sarvika/drawingbook) and which
// components' props it lists (the sources of @sarvika/drawingbook). A test checks that every doc section, example and component named here exists.
import type { DocRef } from './docs'
import { slugify } from './text'

/** One of the variants of an example, shown as a tab over it. */
export interface ExampleVariant {
  ref: string
  label: string
  /** A line under the label, such as the prop value. */
  description?: string
}

/** An example: a function of a file in src/examples, as "file:Function". */
export interface ExampleRef {
  /** The example; with `variants`, the first variant's ref. */
  ref: string
  title: string
  note?: string
  /** Versions of the example, shown one at a time under tabs. Full screen shows only the one chosen. */
  variants?: readonly ExampleVariant[]
}

/** Components whose props a page lists: their file under @sarvika/drawingbook's src/ and their exported names. */
export interface ApiRef {
  file: string
  names: readonly string[]
}

export interface ComponentPage {
  kind: 'component'
  slug: string
  name: string
  description: string
  examples: readonly ExampleRef[]
  api: readonly ApiRef[]
  /** The ## section whose When to use, Do and Don't subsections the page shows after its demo. */
  guide: DocRef
  usage?: readonly DocRef[]
  style?: readonly DocRef[]
  accessibility?: readonly DocRef[]
  related?: readonly string[]
  /** A body of its own, by its key in site/articles.tsx, shown after the guidance. */
  body?: string
}

export interface ArticlePage {
  kind: 'article'
  slug: string
  name: string
  description: string
  /** A page of its own (Color, Typography), by its key in site/articles.tsx. */
  body?: string
  /** The ## section whose When to use, Do and Don't subsections the page shows. Only Getting started has none. */
  guide?: DocRef
  /** The component pages the pattern is built from, by slug, shown first. */
  components?: readonly string[]
  docs?: readonly DocRef[]
  examples?: readonly ExampleRef[]
}

export type Page = ComponentPage | ArticlePage

/** A heading in the side menu over related pages of a group, by slug. */
export interface Section {
  label: string
  slugs: readonly string[]
}

export interface Group {
  id: string
  label: string
  description: string
  pages: readonly Page[]
  /** Headings over the pages in the side menu. Without them the pages are listed as given. */
  sections?: readonly Section[]
}

const ui = (...names: string[]): ApiRef => ({ file: 'components/ui.tsx', names })
const file = (path: string, ...names: string[]): ApiRef => ({ file: `components/${path}`, names })
const doc = (name: string, ...sections: string[]): DocRef => ({ file: `${name}.md`, sections })
const keys = (...sections: string[]): DocRef => ({ file: 'keyboard.md', sections })

/** AppShell's page backgrounds, on the Side menu and Background pages. */
const BACKGROUND_EXAMPLE: ExampleRef = {
  ref: 'shell:GlowBackground',
  title: 'Background',
  note: 'AppShell\'s background: what is drawn on the canvas behind the frame. Glow is the default.',
  variants: [
    { ref: 'shell:GlowBackground', label: 'Glow', description: '"glow"' },
    { ref: 'shell:PlainBackground', label: 'Plain', description: '"plain"' },
    { ref: 'shell:WashBackground', label: 'Wash', description: '"wash"' },
    { ref: 'shell:DotsBackground', label: 'Dots', description: '"dots"' },
    { ref: 'shell:GridBackground', label: 'Grid', description: '"grid"' },
    { ref: 'shell:CustomBackground', label: 'Custom', description: '{ image, darkImage }' },
  ],
}

/** AppShell's page widths, on the Layout page of App shell and navigation. */
const WIDTH_EXAMPLE: ExampleRef = {
  ref: 'shell:FluidWidth',
  title: 'Page width',
  note: 'AppShell\'s width, in a window 1920px wide. Text, the table and the code block share the page\'s edges in each mode.',
  variants: [
    { ref: 'shell:FluidWidth', label: 'Fluid', description: '"fluid"' },
    { ref: 'shell:FixedWidth', label: 'Fixed', description: '"fixed": at most 1280px' },
    { ref: 'shell:NarrowWidth', label: 'Narrow', description: '"narrow": at most 960px' },
  ],
}

/** AppShell's layouts, on the Layout page of App shell and navigation. */
const LAYOUT_EXAMPLE: ExampleRef = {
  ref: 'shell:SideMenu',
  title: 'Layout',
  note: 'AppShell\'s layout.',
  variants: [
    { ref: 'shell:SideMenu', label: 'Side menu', description: '"side"' },
    { ref: 'shell:DockedMenu', label: 'Docked menu', description: '"side-docked"' },
    { ref: 'shell:HeaderNavigation', label: 'Floating header', description: '"header"' },
    { ref: 'shell:FullHeader', label: 'Full-width header', description: '"header-full"' },
    { ref: 'shell:HeaderWithSidebar', label: 'Header and menu', description: '"header-side"' },
    { ref: 'shell:HeaderWithSearch', label: 'Header and search', description: '"header-search"' },
    { ref: 'shell:FramelessLayout', label: 'Frameless', description: '"frameless"' },
  ],
}

const COMPONENTS: ComponentPage[] = [
  {
    kind: 'component',
    slug: 'account-menu',
    name: 'Account menu',
    description: 'Who is signed in, with a menu: My profile, the setup pages and Sign out.',
    examples: [{ ref: 'shell:Account', title: 'Account menu' }, { ref: 'shell:AccountPlacements', title: 'Side menu, folded side menu, and without rows', note: 'The last has no extra rows and no Sign out.' }],
    api: [file('ShellParts.tsx', 'AccountMenu')],
    guide: doc('app-shell', 'Account menu'),
    usage: [doc('app-shell', 'Account menu')],
    related: ['side-menu', 'header-navigation'],
  },
  {
    kind: 'component',
    slug: 'avatar',
    name: 'Avatar',
    description: 'A person as initials on a stable color, with their photo over them when there is one; several overlap in a stack.',
    examples: [{ ref: 'data:Avatars', title: 'Sizes and status' }, { ref: 'data:AvatarVariants', title: 'Initials, photo and seed' }, { ref: 'data:Stacks', title: 'Avatar stack', note: 'Sizes, a limit with +N, and photos with hover text.' }],
    api: [ui('Avatar', 'AvatarStack')],
    guide: doc('people', 'Avatar'),
    usage: [doc('people', 'Avatar', 'Avatar stack')],
    style: [doc('people', 'Motion', 'Loading')],
    accessibility: [doc('people', 'Accessibility')],
    related: ['person'],
  },
  {
    kind: 'component',
    slug: 'badge',
    name: 'Badge',
    description: 'The state of a thing or a role, in one of five tones and three fills. Read-only.',
    examples: [
      { ref: 'feedback:Badges', title: 'Tones' },
      { ref: 'feedback:BadgeVariants', title: 'Outline, soft and solid' },
      { ref: 'feedback:BadgeIcons', title: 'Icons and no dot' },
      { ref: 'feedback:BadgeSizes', title: 'Sizes and shapes' },
    ],
    api: [ui('Badge')],
    guide: doc('status', 'Badge'),
    usage: [doc('status', 'Rule', 'Badge, chip or tag', 'Badge')],
    style: [doc('status', 'Motion')],
    accessibility: [doc('status', 'Accessibility')],
    related: ['chip', 'tag', 'notice'],
  },
  {
    kind: 'component',
    slug: 'bar-list',
    name: 'Bar list',
    description: 'A ranked list: each name with its value and share, and a bar under it.',
    examples: [{ ref: 'data:RankedBars', title: 'Bar list' }],
    api: [ui('BarList')],
    guide: doc('data', 'Bar list'),
    usage: [doc('data', 'Bar list', 'Colors')],
    style: [doc('data', 'Motion')],
    accessibility: [doc('data', 'Accessibility')],
    related: ['progress-bar'],
  },
  {
    kind: 'component',
    slug: 'breadcrumbs',
    name: 'Breadcrumbs',
    description: 'The way back and the path to the current page, for a page reached from another one.',
    examples: [{ ref: 'navigation:Trail', title: 'Breadcrumbs' }, { ref: 'navigation:TrailVariants', title: 'One level, and a crumb that acts', note: 'The second trail goes back without a link.' }],
    api: [file('Breadcrumbs.tsx', 'Breadcrumbs')],
    guide: doc('containers', 'Breadcrumbs'),
    usage: [doc('containers', 'Page header')],
    related: ['page-header'],
  },
  {
    kind: 'component',
    slug: 'button',
    name: 'Button',
    description: 'Does something on the page: save, delete, export. Six variants in three heights, and a square button for an icon alone.',
    examples: [
      { ref: 'actions:ButtonVariants', title: 'Variants' },
      { ref: 'actions:ButtonSizes', title: 'Every variant in every size', note: '28, 32 and 40px high.' },
      { ref: 'actions:ButtonDisabled', title: 'Disabled' },
      { ref: 'actions:ButtonWithIcons', title: 'With an icon', note: 'Hover to see the icon motion.' },
      { ref: 'actions:ButtonLoadingAndDone', title: 'Loading and done', note: 'Press Save: the spinner shows after 200ms, the check for 1.6s. The last two stay loading.' },
      { ref: 'actions:IconButtons', title: 'Icon button variants' },
      { ref: 'actions:IconButtonSizesAndStates', title: 'Icon button sizes and states', note: 'Small, medium, large, disabled and loading.' },
    ],
    api: [ui('Button', 'IconButton')],
    guide: doc('buttons', 'Button'),
    usage: [doc('buttons', 'Look: raised', 'Rules', 'States', 'Loading and done')],
    style: [doc('buttons', 'Motion')],
    accessibility: [doc('buttons', 'Accessibility')],
    related: ['link', 'menu-button'],
  },
  {
    kind: 'component',
    slug: 'card',
    name: 'Card',
    description: 'A raised surface for one piece of content, with a title, actions and its own loading, refresh and error states.',
    examples: [{ ref: 'data:CardVariants', title: 'Variants' }, { ref: 'data:CardStates', title: 'States in motion', note: 'Press Load, Refresh or Fail.' }, { ref: 'data:CardFooter', title: 'Footer', note: 'Buttons for the whole card on a band along the bottom, the main action last.' }, { ref: 'data:CardOutline', title: 'Outline', note: 'variant="outline": a card inside a card, with an edge instead of a second shadow.' }, { ref: 'data:CardSections', title: 'Sections', note: 'divided: facts, a list and the total, with rules from edge to edge.' }],
    api: [ui('Card')],
    guide: doc('containers', 'Card'),
    usage: [doc('containers', 'Card')],
    style: [doc('containers', 'Motion')],
    accessibility: [doc('containers', 'Accessibility')],
    related: ['page-header', 'collapse', 'stack'],
  },
  {
    kind: 'component',
    slug: 'checkbox',
    name: 'Checkbox',
    description: 'One choice that is on or off; a parent box shows a mixed state when some of its rows are ticked.',
    examples: [{ ref: 'inputs:CheckBoxStates', title: 'Off, on and mixed' }, { ref: 'inputs:CheckBoxes', title: 'Checkbox with a mixed parent' }],
    api: [file('data-table/parts.tsx', 'CheckBox')],
    guide: doc('controls', 'Checkbox'),
    usage: [doc('tables', 'The data table kit')],
    related: ['switch', 'data-table'],
  },
  {
    kind: 'component',
    slug: 'chip',
    name: 'Chip',
    description: 'Something to act on in a pill: a filter that is on, which × takes off, or a choice that a click switches on and off.',
    examples: [
      { ref: 'feedback:Chips', title: 'Removable' },
      { ref: 'feedback:ChipToggles', title: 'Toggles' },
      { ref: 'feedback:ChipLeading', title: 'Avatars, swatches and icons' },
      { ref: 'feedback:ChipSizes', title: 'Sizes' },
    ],
    api: [ui('Chip')],
    guide: doc('status', 'Chip'),
    usage: [doc('status', 'Badge, chip or tag', 'Chip')],
    accessibility: [doc('status', 'Accessibility')],
    related: ['filters', 'badge', 'tag'],
  },
  {
    kind: 'component',
    slug: 'collapse',
    name: 'Collapse',
    description: 'Content that opens and closes with a height animation.',
    examples: [{ ref: 'data:Folding', title: 'Collapse' }],
    api: [ui('Collapse')],
    guide: doc('containers', 'Folding groups and rows'),
    usage: [doc('containers', 'Folding groups and rows')],
    related: ['card'],
  },
  {
    kind: 'component',
    slug: 'color-input',
    name: 'Color input',
    description: 'Picks a color for an item: one of the presets or any color.',
    examples: [{ ref: 'inputs:ColorField', title: 'Color input' }],
    api: [ui('ColorInput')],
    guide: doc('controls', 'Color input'),
    usage: [doc('data', 'Colors')],
    related: ['tag'],
  },
  {
    kind: 'component',
    slug: 'command-palette',
    name: 'Command palette',
    description: 'Jump to any page or record from the keyboard (⌘K or Ctrl+K).',
    examples: [
      { ref: 'shell:Palette', title: 'Search button and palette', note: 'Full, icon and responsive buttons. The palette also opens with ⌘K or Ctrl+K on this page.' },
      { ref: 'shell:LoadedPalette', title: 'Loaded results', note: 'Orders come from a simulated server as you type, through useCommandSearch.' },
    ],
    api: [file('CommandPalette.tsx', 'CommandPalette'), file('ShellParts.tsx', 'SearchButton')],
    guide: doc('app-shell', 'Command palette'),
    usage: [doc('app-shell', 'Command palette')],
    accessibility: [keys('App-wide keys', 'Dialogs, menus and pickers')],
    related: ['side-menu', 'shortcuts-dialog'],
  },
  {
    kind: 'component',
    slug: 'confirm-dialog',
    name: 'Confirm dialog',
    description: 'Asks before something that cannot be undone. One dialog for the whole app, opened from anywhere.',
    examples: [{ ref: 'actions:ConfirmDialog', title: 'Destructive and plain' }],
    api: [file('Confirm.tsx', 'confirmDialog')],
    guide: doc('containers', 'Confirm dialog'),
    usage: [doc('motion-loading', 'Dialogs, menus and panels')],
    accessibility: [keys('Dialogs, menus and pickers')],
    related: ['modal', 'button'],
  },
  {
    kind: 'component',
    slug: 'data-table',
    name: 'Data table',
    description: 'The table kit: search, columns, density, selection with a batch bar, resizing, reordering, totals, sections and lazy loading. Each part is a switch.',
    examples: [
      { ref: 'tables:FullDataTable', title: 'Everything on', note: 'Tick rows for the batch bar; drag a heading edge to resize.' },
      { ref: 'tables:SmallDataTable', title: 'Only columns and sorting' },
      { ref: 'tables:DataTableStates', title: 'Loading, error and empty' },
      { ref: 'tables:DataTableSections', title: 'Sections', note: 'Rows grouped by department; a click on a section heading folds it. A row click opens the row.' },
      { ref: 'tables:DataTableExpandable', title: 'Rows with rows under them', note: 'The first and third rows open.' },
    ],
    api: [file('data-table/DataTable.tsx', 'DataTable')],
    guide: doc('tables', 'The data table kit'),
    usage: [doc('tables', 'What makes a table look current', 'The rules', 'Anatomy of a list table', 'Narrowing and arranging', 'The data table kit')],
    accessibility: [doc('tables', 'Accessibility'), keys('Lists and tables')],
    related: ['table', 'sticky-table', 'filters', 'sort-and-group', 'pagination'],
  },
  {
    kind: 'component',
    slug: 'date-picker',
    name: 'Date picker',
    description: 'A date field with a calendar, and a month and year picker.',
    examples: [{ ref: 'inputs:DateField', title: 'Date field' }, { ref: 'inputs:DateFieldStates', title: 'Empty, limited and formatted' }, { ref: 'inputs:MonthField', title: 'Month picker', note: 'The second one allows June to December only.' }],
    api: [file('DatePicker.tsx', 'DateInput', 'MonthPicker')],
    guide: doc('controls', 'Date field'),
    usage: [doc('controls', 'Date field', 'Month picker')],
    accessibility: [keys('Dialogs, menus and pickers')],
    related: ['date-range', 'time-picker', 'month-switcher'],
  },
  {
    kind: 'component',
    slug: 'time-picker',
    name: 'Time picker',
    description: 'Time fields with parts to type in and hour and minute grids, a day timeline for a time range, and date and time fields.',
    examples: [
      { ref: 'inputs:TimeField', title: 'Time field', note: 'Pick an hour, then a minute; or type any time, such as 16:37, in the parts.' },
      { ref: 'inputs:HourCycles', title: '24-hour and 12-hour time', note: 'HourCycleProvider sets the hour cycle for every time control inside it. The stored values stay 24-hour.' },
      { ref: 'inputs:TimeFieldStates', title: 'Empty, limited, quarter hours and disabled' },
      { ref: 'inputs:TimeSeconds', title: 'With seconds' },
      { ref: 'inputs:TimeSegments', title: 'Typed in place', note: 'No panel: type digits, or use the arrow keys on a part.' },
      { ref: 'inputs:TimeRange', title: 'Time range on one day', note: 'Click a start block and an end block on the day; the time between is shaded.' },
      { ref: 'inputs:DateTime', title: 'Date and time' },
      { ref: 'inputs:DateTimeRange', title: 'Date and time range', note: 'Days on the calendar, a start and an end time under it.' },
    ],
    api: [file('TimePicker.tsx', 'TimeInput', 'TimeSegmentInput', 'TimeRangeField', 'DateTimeInput'), file('DateRangeControl.tsx', 'DateTimeRangeField'), file('TimeParts.tsx', 'HourCycleProvider')],
    guide: doc('controls', 'Time field'),
    usage: [doc('controls', 'Time field')],
    accessibility: [keys('Dialogs, menus and pickers')],
    related: ['date-picker', 'date-range'],
  },

  {
    kind: 'component',
    slug: 'date-range',
    name: 'Date range',
    description: 'A start and an end date as one field that opens a two-month range calendar.',
    examples: [{ ref: 'inputs:DateRange', title: 'Date range' }, { ref: 'inputs:DateRangeStates', title: 'Empty, open end, locked start and disabled' }],
    api: [file('DateRangeControl.tsx', 'DateRangeField')],
    guide: doc('controls', 'Date range'),
    usage: [doc('controls', 'Date range')],
    accessibility: [keys('Dialogs, menus and pickers')],
    related: ['date-picker'],
  },

  {
    kind: 'component',
    slug: 'empty-state',
    name: 'Empty state',
    description: 'What is missing and what to do next: first use, no matches, all done, or no access.',
    examples: [{ ref: 'feedback:EmptyStates', title: 'Four reasons' }, { ref: 'feedback:EmptyTones', title: 'Tones', note: 'Compact, in each of the five tones.' }, { ref: 'feedback:EmptyAfterFilter', title: 'After a filter', note: 'With live, the message is announced once.' }],
    api: [ui('Empty')],
    guide: doc('states', 'Empty'),
    usage: [doc('states', 'Order', 'Empty')],
    accessibility: [doc('states', 'Accessibility')],
    related: ['error-state', 'loading'],
  },
  {
    kind: 'component',
    slug: 'error-state',
    name: 'Error state',
    description: 'What failed, what is safe and how to try again; a compact line for errors inside forms.',
    examples: [{ ref: 'feedback:ErrorStates', title: 'Compact' }, { ref: 'feedback:ErrorStateFull', title: 'Full size', note: 'A retry with its own label, details, a code and an icon of its own.' }, { ref: 'feedback:InlineErrors', title: 'Inline errors' }],
    api: [ui('ErrorState', 'ErrorText')],
    guide: doc('states', 'Error'),
    usage: [doc('states', 'Error')],
    accessibility: [doc('states', 'Accessibility')],
    related: ['empty-state', 'notice'],
  },
  {
    kind: 'component',
    slug: 'figure',
    name: 'Figure',
    description: 'A number with its unit, in three sizes, with equal-width digits.',
    examples: [{ ref: 'data:Figures', title: 'Sizes' }],
    api: [ui('Figure')],
    guide: doc('numbers', 'Figure'),
    usage: [doc('numbers', 'Figure')],
    related: ['stat', 'progress-bar'],
  },
  {
    kind: 'component',
    slug: 'file-input',
    name: 'File input',
    description: 'Choose a file or drop it on the field, with the accepted types listed.',
    examples: [{ ref: 'inputs:FileField', title: 'File input' }, { ref: 'inputs:FileFieldStates', title: 'File chosen and disabled' }],
    api: [ui('FileInput')],
    guide: doc('controls', 'File input'),
    related: ['text-input'],
  },
  {
    kind: 'component',
    slug: 'filters',
    name: 'Filters',
    description: 'The Filters button of every list and its panel, the chips of the filters that are on, and pill rows for a few choices.',
    examples: [
      { ref: 'navigation:Filters', title: 'Filters panel and chips' },
      { ref: 'navigation:Pills', title: 'Pill row' },
      { ref: 'navigation:BarePills', title: 'Pill row without its label', note: 'For a row under a heading of its own.' },
      { ref: 'navigation:AppliedFilterChips', title: 'Applied filters and summary' },
    ],
    api: [file('FiltersMenu.tsx', 'FiltersMenu', 'FilterChips'), file('Filters.tsx', 'PillRow', 'AppliedFilters', 'FilterSummary')],
    guide: doc('controls', 'Filters'),
    usage: [doc('controls', 'Filters', 'Toolbar popover', 'Loading after a switch')],
    accessibility: [doc('controls', 'Accessibility')],
    related: ['sort-and-group', 'search', 'chip'],
  },
  {
    kind: 'component',
    slug: 'grid',
    name: 'Grid',
    description: 'Columns that place a page\'s parts on shared lines: 4, 8 or 12 by the width of the grid\'s area, one gutter between them.',
    examples: [
      { ref: 'layout:GridSpans', title: 'Spans', note: 'Change the area width: the grid follows its own width, not the screen. Full screen shows 12 columns.' },
      { ref: 'layout:GridDashboard', title: 'A dashboard', note: 'Two columns of 5 and 7 at lg, each with its own cards.' },
      {
        ref: 'layout:GridNarrow',
        title: 'Modes',
        variants: [
          { ref: 'layout:GridNarrow', label: 'Narrow', description: '16px gutter, for cards' },
          { ref: 'layout:GridWide', label: 'Wide', description: '32px gutter, for forms' },
          { ref: 'layout:GridCondensed', label: 'Condensed', description: '1px lines, for tiles' },
        ],
      },
      { ref: 'layout:GridNesting', title: 'Nesting', note: 'A grid inside a column of 7: its fields count out of 7 and sit on the page\'s column lines.' },
      { ref: 'layout:AspectRatios', title: 'Aspect ratio' },
    ],
    api: [file('Grid.tsx', 'Grid', 'Column', 'AspectRatio')],
    guide: doc('grid', 'Grid'),
    usage: [doc('grid', 'Modes', 'Nesting', 'Aspect ratio', 'Why this design')],
    related: ['card', 'stat', 'stack'],
  },
  {
    kind: 'component',
    slug: 'text',
    name: 'Text and heading',
    description: 'Text on the type scale from props: size, color by job and weight; headings by level, sized for the outline.',
    examples: [
      { ref: 'foundations:Headings', title: 'Headings', note: 'Each level\'s default size, a level 2 at 16px, and truncation in a row.' },
      { ref: 'foundations:TextTones', title: 'Tones' },
      { ref: 'foundations:TypeScale', title: 'In a record header' },
    ],
    api: [file('Text.tsx', 'Text', 'Heading')],
    guide: doc('foundations', 'Typography'),
    usage: [doc('foundations', 'Typography')],
    related: ['stack', 'card'],
  },
  {
    kind: 'component',
    slug: 'stack',
    name: 'Stack',
    description: 'Children in a column or a row, a fixed gap apart, with rules between them if wanted: the inside of a card, a form or a toolbar.',
    examples: [
      { ref: 'layout:StackDirections', title: 'Column and row', note: 'Fields in a column; buttons in a row, centered so a small and a medium button line up.' },
      { ref: 'layout:StackTitleRow', title: 'Title and actions', note: 'justify="between", with a row on each side.' },
      { ref: 'layout:StackDividers', title: 'Dividers', note: 'Rules in the middle of the gap, across a row and down a column. For rules from edge to edge of a card, see Card\'s sections.' },
    ],
    api: [file('Stack.tsx', 'Stack')],
    guide: doc('grid', 'Stack'),
    usage: [doc('grid', 'Stack')],
    related: ['grid', 'card'],
  },
  {
    kind: 'component',
    slug: 'surface',
    name: 'Surface',
    description: 'A box with a fill, a corner and a shadow from the tokens, laid out like a stack: a frame of a fixed height, a menu or a tinted area.',
    examples: [
      { ref: 'layout:SurfaceFrame', title: 'A frame with a side list', note: 'A row with a rule between a panel-toned list and the pane it switches.' },
      { ref: 'layout:SurfaceResizable', title: 'Resizable sections', note: 'A row whose list and pane resize side to side; the pane is a column whose sections resize top to bottom.' },
      { ref: 'layout:SurfaceTones', title: 'Tones', note: 'Tinted tones also set their text color; flat surfaces take an outline.' },
    ],
    api: [file('Surface.tsx', 'Surface')],
    guide: doc('grid', 'Surface'),
    usage: [doc('grid', 'Surface')],
    related: ['stack', 'card'],
  },
  {
    kind: 'component',
    slug: 'icon',
    name: 'Icon',
    description: 'Lucide icons: sizes, stroke widths and colors, how components take them, and an icon on a filled circle or square.',
    examples: [
      { ref: 'foundations:IconUse', title: 'Icons on a card', note: 'A title icon and buttons at 16px, a meta line at 14px and a badge icon at 12px, laid out with Stack.' },
      { ref: 'foundations:IconSizes', title: 'Sizes', note: '10, 12, 14, 16 and 20px.' },
      { ref: 'foundations:IconMarks', title: 'Icon marks', note: 'Soft and solid, circle and square, in the tones.' },
    ],
    api: [file('Icon.tsx', 'Icon', 'IconMark')],
    guide: doc('foundations', 'Icons'),
    usage: [doc('foundations', 'Icons')],
    body: 'icons',
    related: ['button', 'avatar'],
  },
  {
    kind: 'component',
    slug: 'frameless-page',
    name: 'Frameless page',
    description: 'A page without the frame, on the app\'s background: for sign-in, sign-up, password reset and other pages outside the app.',
    examples: [
      { ref: 'shell:SignIn', title: 'Sign-in page', note: 'FramelessShell with the brand, a theme switch in actions and links in footer.' },
      { ref: 'shell:SignInPhone', title: 'Phone width' },
      { ref: 'shell:SplitSignIn', title: 'Beside a panel', note: 'width="narrow" with a Grid of two Columns of 6. The grid follows its own width: 12 columns here.' },
      { ref: 'shell:SplitSignInPhone', title: 'Beside a panel, at phone width', note: 'Below the grid\'s md size the columns stack, the form first.' },
      { ref: 'shell:SignUp', title: 'Fields in a grid', note: 'At the form width (400px) the grid has 4 columns, so the name fields span 2 each.' },
      {
        ref: 'shell:BareSignIn',
        title: 'Without the top and bottom rows',
        note: 'No brand, actions or footer: the page is all there is.',
        variants: [
          { ref: 'shell:BareSignIn', label: 'Sign-in', description: 'The brand\'s mark above the heading' },
          { ref: 'shell:BareNotFound', label: 'Not found', description: 'ErrorState as the page' },
          { ref: 'shell:BareOnboarding', label: 'Onboarding', description: 'width="narrow", align="top"' },
        ],
      },
      { ref: 'shell:SignInDots', title: 'On another background', note: 'background="dots".' },
      { ref: 'shell:FramelessLayout', title: 'Inside the app', note: 'AppShell with layout="frameless": no menu, the account at the top right, the pages in search (⌘K or Ctrl+K in the frame).' },
    ],
    api: [file('FramelessShell.tsx', 'FramelessShell')],
    guide: doc('app-shell', 'Frameless page'),
    usage: [doc('app-shell', 'Frameless page')],
    related: ['header-navigation', 'side-menu', 'theme-switch'],
  },
  {
    kind: 'component',
    slug: 'header-navigation',
    name: 'Header navigation',
    description: 'The pages in a bar at the top, floating or across the full width, with search beside them or as a wide field; or a header over a side menu.',
    examples: [
      { ref: 'shell:HeaderNavigation', title: 'Floating header', note: 'layout="header", the default with four pages or fewer (topNavMaxItems).' },
      { ref: 'shell:FullHeader', title: 'Full-width header', note: 'layout="header-full": on the top edge, across the whole width.' },
      { ref: 'shell:HeaderWithSearch', title: 'Header with search', note: 'layout="header-search": a wide search field in the bar, the pages on a row under it.' },
      { ref: 'shell:HeaderWithSidebar', title: 'Header with a side menu', note: 'layout="header-side": the brand, search and account in the bar; the pages in a side menu under it.' },
      { ref: 'shell:BrandMark', title: 'Brand', note: 'Text always, from the lg breakpoint, never, and a logo of its own.' },
    ],
    api: [file('AppShell.tsx', 'AppShell'), file('TopNav.tsx', 'TopNav'), file('ShellParts.tsx', 'Brand')],
    guide: doc('app-shell', 'Header navigation'),
    usage: [doc('app-shell', 'Layout')],
    accessibility: [doc('app-shell', 'Accessibility')],
    related: ['side-menu', 'account-menu'],
  },

  {
    kind: 'component',
    slug: 'kbd',
    name: 'Key',
    description: 'A key or a key combination in running text.',
    examples: [{ ref: 'actions:KeyHints', title: 'Keys' }],
    api: [ui('Kbd')],
    guide: doc('keyboard', 'Key hints'),
    accessibility: [keys('Listing a page\'s keys')],
    related: ['shortcuts-dialog'],
  },
  {
    kind: 'component',
    slug: 'link',
    name: 'Link',
    description: 'Goes somewhere: in a sentence, on its own line with an arrow, or shaped like a button.',
    examples: [{ ref: 'actions:Links', title: 'Links' }, { ref: 'actions:ButtonLinkVariants', title: 'Button links: variants and sizes' }],
    api: [ui('TextLink', 'TextAnchor', 'ArrowLink', 'ButtonLink', 'ButtonAnchor')],
    guide: doc('buttons', 'Link'),
    usage: [doc('buttons', 'Parts', 'Rules')],
    accessibility: [doc('buttons', 'Accessibility')],
    related: ['button'],
  },
  {
    kind: 'component',
    slug: 'loading',
    name: 'Loading',
    description: 'Placeholders in the shape of what is coming, shown only after 300ms, and the saving line.',
    examples: [
      { ref: 'feedback:Skeletons', title: 'Skeletons' },
      { ref: 'feedback:LoadingRegions', title: 'Spinner and page skeleton' },
      { ref: 'feedback:SavingStates', title: 'Saving line: both kinds' },
      { ref: 'feedback:Saving', title: 'Saving line in use' },
    ],
    api: [ui('Skeleton', 'SkeletonShape', 'Spinner', 'PageSkeleton', 'SaveLine')],
    guide: doc('states', 'Loading'),
    usage: [doc('states', 'Loading'), doc('motion-loading', 'Skeletons', 'Saving')],
    accessibility: [doc('states', 'Accessibility')],
    related: ['empty-state', 'card'],
  },

  {
    kind: 'component',
    slug: 'menu-button',
    name: 'Menu button',
    description: 'A button that opens a list of actions or of choices.',
    examples: [{ ref: 'actions:MenuButtons', title: 'Actions, choices and icon only' }, { ref: 'actions:MenuButtonVariants', title: 'Variants and sizes' }, { ref: 'actions:MenuItemKinds', title: 'Every item kind', note: 'Headings, actions, choices, links and a download.' }],
    api: [ui('MenuButton')],
    guide: doc('buttons', 'Menu button'),
    usage: [doc('motion-loading', 'Dialogs, menus and panels')],
    accessibility: [keys('Dialogs, menus and pickers')],
    related: ['button', 'select'],
  },
  {
    kind: 'component',
    slug: 'modal',
    name: 'Modal',
    description: 'A dialog over the page for a short task. Escape and a click outside close it; the focus stays inside.',
    examples: [{ ref: 'feedback:Dialog', title: 'Modal' }, { ref: 'feedback:DialogVariants', title: 'Wide, not dismissable and without a footer' }],
    api: [ui('Modal')],
    guide: doc('containers', 'Dialog'),
    usage: [doc('containers', 'Dialog'), doc('motion-loading', 'Dialogs, menus and panels')],
    accessibility: [keys('Dialogs, menus and pickers')],
    related: ['confirm-dialog', 'side-panel'],
  },
  {
    kind: 'component',
    slug: 'month-switcher',
    name: 'Month switcher',
    description: 'Previous and next month around the month name, which opens a month grid; This month brings you back.',
    examples: [{ ref: 'navigation:MonthSwitcher', title: 'Month switcher' }],
    api: [file('MonthTabs.tsx', 'MonthTabs')],
    guide: doc('controls', 'Month picker'),
    usage: [doc('controls', 'Month picker')],
    related: ['date-picker', 'slide-text'],
  },
  {
    kind: 'component',
    slug: 'multi-select',
    name: 'Multi select',
    description: 'A dropdown with a search box and checkboxes; an empty choice means all.',
    examples: [{ ref: 'inputs:MultiSelectField', title: 'People and departments' }, { ref: 'inputs:MultiSelectCompact', title: 'Compact', note: 'No visible label, a set width and codes.' }],
    api: [file('MultiSelect.tsx', 'MultiSelect')],
    guide: doc('controls', 'Multi-select'),
    usage: [doc('controls', 'Dropdown (Select and MultiSelect)')],
    accessibility: [keys('Dialogs, menus and pickers')],
    related: ['select', 'filters'],
  },
  {
    kind: 'component',
    slug: 'notice',
    name: 'Notice',
    description: 'A message in the page about the page: a warning, an error, a success or information.',
    examples: [{ ref: 'feedback:Notices', title: 'Tones' }, { ref: 'feedback:NoticeVariants', title: 'Variants', note: 'Card, outline, soft and solid, in every tone.' }, { ref: 'feedback:NoticeVariantParts', title: 'Variants with their parts', note: 'Action, dismiss and the compact form in each fill.' }, { ref: 'feedback:NoticeCompact', title: 'Compact, in every tone' }, { ref: 'feedback:NoticeParts', title: 'Parts', note: 'Title, line, action, dismiss and an icon of its own.' }, { ref: 'feedback:NoticeAfterLoad', title: 'After an action', note: 'It appears with a delay and is announced once.' }],
    api: [ui('Notice')],
    guide: doc('status', 'Notice'),
    usage: [doc('status', 'Rule', 'Notice')],
    style: [doc('status', 'Motion')],
    accessibility: [doc('status', 'Accessibility')],
    related: ['toast', 'badge'],
  },
  {
    kind: 'component',
    slug: 'page-header',
    name: 'Page header',
    description: 'The title of a page with its count, description, scope controls and actions; section headings inside the page.',
    examples: [{ ref: 'data:Header', title: 'Page header' }, { ref: 'data:HeaderVariants', title: 'From a title alone to every part', note: 'Title; count and description; breadcrumbs, scope controls and actions.' }, { ref: 'data:Heading', title: 'Section heading', note: 'With a link, with a note, and alone.' }],
    api: [ui('PageHeader', 'SectionHeading')],
    guide: doc('containers', 'Page header'),
    usage: [doc('containers', 'Page header', 'Section heading')],
    accessibility: [doc('containers', 'Accessibility')],
    related: ['breadcrumbs', 'card'],
  },
  {
    kind: 'component',
    slug: 'pagination',
    name: 'Pagination',
    description: 'Pages of a long table with the row count and a page size.',
    examples: [{ ref: 'navigation:Pages', title: 'Pagination' }, { ref: 'navigation:PagesShort', title: 'Without a page size, and on one page' }],
    api: [ui('Pagination')],
    guide: doc('tables', 'Pagination'),
    usage: [doc('tables', 'Pagination')],
    related: ['table', 'data-table'],
  },
  {
    kind: 'component',
    slug: 'person',
    name: 'Person',
    description: 'A person with their avatar, name and a second line; a compact tag; a list of names.',
    examples: [{ ref: 'data:People', title: 'Person row, tag and list' }, { ref: 'data:PersonVariants', title: 'Sizes, photo, code and a linked name; empty lists' }],
    api: [ui('Person', 'PersonTag', 'PersonList')],
    guide: doc('people', 'Person row'),
    usage: [doc('people', 'Person row')],
    accessibility: [doc('people', 'Accessibility')],
    related: ['avatar'],
  },
  {
    kind: 'component',
    slug: 'progress-bar',
    name: 'Progress bar',
    description: 'Progress toward a target on a pale track, with a mark where it should be today and the status in words.',
    examples: [{ ref: 'data:ProgressBar', title: 'Progress with a mark', note: 'Press the buttons to change the count.' }, { ref: 'data:ProgressStates', title: 'Every state', note: 'No state, warn, ok and bad; without a mark; a color of its own and a taller bar.' }],
    api: [ui('Progress', 'ProgressNote')],
    guide: doc('numbers', 'Progress bar'),
    usage: [doc('numbers', 'Progress bar')],
    accessibility: [doc('numbers', 'Accessibility')],
    related: ['figure', 'stat'],
  },
  {
    kind: 'component',
    slug: 'tag',
    name: 'Tag',
    description: 'A named record with its own color mark and code. Plain text, not a status and not a pill.',
    examples: [
      { ref: 'data:Tags', title: 'Tags', note: 'Medium and large, with and without a detail, and without a color.' },
      { ref: 'data:TagSizes', title: 'Sizes and layouts', note: 'Small, medium and large stacked, then on one line.' },
      { ref: 'data:TagMarks', title: 'Dot and square marks' },
      { ref: 'data:Dots', title: 'Color dots', note: 'The presets, and sizes 6 to 16.' },
    ],
    api: [ui('Tag', 'Dot')],
    guide: doc('data', 'Tags and dots'),
    usage: [doc('data', 'Tags and dots'), doc('status', 'Badge, chip or tag')],
    related: ['color-input', 'badge', 'chip'],
  },
  {
    kind: 'component',
    slug: 'rich-text',
    name: 'Rich text',
    description: 'A text box with bold, italic, lists and links, and the view of what was written.',
    examples: [{ ref: 'extras:RichText', title: 'Editor and view' }],
    api: [file('RichText.tsx', 'RichEditor', 'RichView')],
    guide: doc('text', 'Rich text'),
    related: ['text-input'],
  },
  {
    kind: 'component',
    slug: 'search',
    name: 'Search',
    description: 'The search field of a list: it grows when used, names what it searches and counts the matches. / focuses it.',
    examples: [{ ref: 'inputs:Search', title: 'Search field' }, { ref: 'inputs:SearchVariants', title: 'Growing right and left', note: 'One placeholder; with a count of the matches.' }],
    api: [ui('SearchInput')],
    guide: doc('controls', 'Search bar'),
    usage: [doc('controls', 'Search bar')],
    accessibility: [keys('App-wide keys')],
    related: ['filters', 'command-palette'],
  },
  {
    kind: 'component',
    slug: 'segmented-switch',
    name: 'Segmented switch',
    description: 'A few choices that filter or group one view, with a thumb that slides to the chosen one.',
    examples: [{ ref: 'navigation:SegmentedSwitch', title: 'With icons' }, { ref: 'navigation:SegmentedCounts', title: 'Counts, disabled and small' }],
    api: [ui('Segmented')],
    guide: doc('controls', 'Segmented switch'),
    usage: [doc('controls', 'Segmented switch', 'Two meanings, two roles')],
    style: [doc('controls', 'Motion')],
    accessibility: [doc('controls', 'Keyboard', 'Accessibility')],
    related: ['tabs', 'filters'],
  },
  {
    kind: 'component',
    slug: 'select',
    name: 'Select',
    description: 'One choice from a list. It takes option elements and draws its own list, with a search box for long lists.',
    examples: [{ ref: 'inputs:SelectField', title: 'Select' }, { ref: 'inputs:SelectGrouped', title: 'Grouped and searchable' }, { ref: 'inputs:SelectStates', title: 'Placeholder, custom value, people, error and disabled' }],
    api: [ui('Select')],
    guide: doc('controls', 'Select'),
    usage: [doc('controls', 'Dropdown (Select and MultiSelect)')],
    accessibility: [keys('Dialogs, menus and pickers')],
    related: ['multi-select', 'menu-button'],
  },
  {
    kind: 'component',
    slug: 'shortcuts-dialog',
    name: 'Shortcuts dialog',
    description: 'The list of keyboard shortcuts: the keys of the page and the app-wide ones. Shift+K or ? opens it.',
    examples: [{ ref: 'shell:Shortcuts', title: 'Shortcuts dialog' }],
    api: [file('ShortcutsDialog.tsx', 'ShortcutsDialog')],
    guide: doc('keyboard', 'Listing a page\'s keys'),
    usage: [keys('App-wide keys', 'Listing a page\'s keys')],
    accessibility: [keys('Rules for every key handler')],
    related: ['kbd', 'command-palette'],
  },
  {
    kind: 'component',
    slug: 'side-menu',
    name: 'Side menu',
    description: 'The navigation of an app: sections of pages in a floating card at the left, folding to icons, and a drawer on a phone.',
    examples: [
      { ref: 'shell:SideMenu', title: 'Floating side menu', note: 'layout="side", the default with more than four pages. ⌘B or Ctrl+B in the frame folds the menu.' },
      { ref: 'shell:CollapsedMenu', title: 'Folded to icons' },
      { ref: 'shell:DockedMenu', title: 'Docked side menu', note: 'layout="side-docked": on the left edge, full height.' },
      BACKGROUND_EXAMPLE,
      { ref: 'shell:HeaderWithSidebar', title: 'Under a header', note: 'layout="header-side": the header holds the brand, search and account; the fold button is at the foot of the menu.' },
      { ref: 'shell:PhoneMenu', title: 'Phone width', note: 'The menu opens as a drawer from the button at the top.' },
      { ref: 'shell:PhoneHeader', title: 'Phone width, under a header', note: 'The menu button in the header opens the side menu as a drawer.' },
      { ref: 'shell:MenuTooltip', title: 'Rail tooltip', note: 'The name and key of an item while the menu is folded.' },
    ],
    api: [file('AppShell.tsx', 'AppShell'), file('ShellParts.tsx', 'RailTip')],
    guide: doc('app-shell', 'Side menu'),
    usage: [doc('app-shell', 'Layout', 'Background', 'Side menu anatomy', 'Item states', 'Collapsed menu', 'Phone')],
    style: [doc('app-shell', 'Tokens')],
    accessibility: [doc('app-shell', 'Accessibility'), keys('App-wide keys')],
    related: ['header-navigation', 'account-menu', 'command-palette'],
  },
  {
    kind: 'component',
    slug: 'side-panel',
    name: 'Side panel',
    description: 'The details of a list item beside the list, or a sheet from the right on a narrow screen.',
    examples: [{ ref: 'data:DetailsPanel', title: 'Inline panel' }, { ref: 'data:PanelVariants', title: 'Flush with a footer, and a sheet' }],
    api: [file('SidePanel.tsx', 'SidePanel')],
    guide: doc('containers', 'Side panel'),
    usage: [doc('containers', 'Side panel'), doc('page-layout', 'List with a details pane')],
    accessibility: [keys('Dialogs, menus and pickers')],
    related: ['modal', 'data-table'],
  },
  {
    kind: 'component',
    slug: 'slide-text',
    name: 'Slide text',
    description: 'Text that slides toward the side you moved when its value changes, for steppers.',
    examples: [{ ref: 'navigation:SlidingText', title: 'Slide text' }],
    api: [file('SlideText.tsx', 'SlideText')],
    guide: doc('controls', 'Slide text'),
    usage: [doc('controls', 'Motion')],
    related: ['month-switcher'],
  },
  {
    kind: 'component',
    slug: 'sort-and-group',
    name: 'Sort and group',
    description: 'The Sort & group button of a list and its panel: sort chips, a direction switch, group tiles and Reset.',
    examples: [{ ref: 'navigation:SortAndGroup', title: 'Sort and group' }, { ref: 'navigation:SortOnly', title: 'Sort only, with section folding' }],
    api: [file('SortGroup.tsx', 'SortGroup')],
    guide: doc('controls', 'Sort and group panel'),
    usage: [doc('controls', 'Sort and group panel', 'Toolbar popover')],
    accessibility: [doc('controls', 'Accessibility'), keys('Sections and trees')],
    related: ['filters', 'data-table'],
  },
  {
    kind: 'component',
    slug: 'stat',
    name: 'Stat',
    description: 'A figure with its label and note, a status, an icon chip, a change and a small graph; or a strip of cells.',
    examples: [{ ref: 'data:Stats', title: 'Stat blocks with graphs' }, { ref: 'data:StatStates', title: 'Progress, active, opens, link, loading and compact' }, { ref: 'data:GraphTones', title: 'Graph tones', note: 'accent, good, warn and bad.' }, { ref: 'data:Cells', title: 'Cell strip' }, { ref: 'data:CellColumns', title: 'Two and four columns' }],
    api: [ui('Stat', 'StatCells', 'StatArea', 'StatColumns', 'StatSegments', 'StatDots')],
    guide: doc('numbers', 'Stat block'),
    usage: [doc('numbers', 'Parts', 'Stat block', 'Cell strip')],
    accessibility: [doc('numbers', 'Accessibility')],
    related: ['summary-bar', 'figure'],
  },
  {
    kind: 'component',
    slug: 'summary-bar',
    name: 'Summary bar',
    description: 'The numbers at the top of a list in one bordered bar; each one filters the list.',
    examples: [{ ref: 'data:Summary', title: 'Summary bar' }],
    api: [file('SummaryBar.tsx', 'SummaryBar')],
    guide: doc('numbers', 'Summary bar'),
    usage: [doc('numbers', 'Summary bar')],
    related: ['stat', 'filters'],
  },
  {
    kind: 'component',
    slug: 'switch',
    name: 'Switch',
    description: 'A setting that takes effect at once: on or off.',
    examples: [{ ref: 'inputs:Switches', title: 'Every state' }],
    api: [file('data-table/parts.tsx', 'Switch')],
    guide: doc('controls', 'Switch'),
    related: ['checkbox'],
  },
  {
    kind: 'component',
    slug: 'table',
    name: 'Table',
    description: 'The plain table: hairline rows, sortable headings and one highlight that glides to the row under the pointer.',
    examples: [{ ref: 'tables:SimpleTable', title: 'Sortable table' }, { ref: 'tables:TableVariants', title: 'Fixed columns and lazy loading', note: '60 rows, 10 at a time.' }],
    api: [ui('Table', 'Tr', 'Td', 'Th', 'SortableTh')],
    guide: doc('tables', 'Table'),
    usage: [doc('tables', 'The rules')],
    accessibility: [doc('tables', 'Accessibility'), keys('Lists and tables')],
    related: ['data-table', 'sticky-table', 'pagination'],
  },
  {
    kind: 'component',
    slug: 'sticky-table',
    name: 'Sticky table',
    description: 'Headings and totals that stick and a pinned first column: Table with pinFirst and totals, and the parts for a grid written by hand.',
    examples: [{ ref: 'tables:StickyTable', title: 'Monthly grid', note: 'A Table with pinFirst and totals. Scroll the page and the table sideways; 40 rows, 15 at a time.' }],
    api: [ui('Table', 'Th'), file('SideScrollArea.tsx', 'SideScrollArea'), file('SideScrollBar.tsx', 'SideScrollBar'), ui('LazyFooter')],
    guide: doc('tables', 'Hand-built sticky tables'),
    usage: [doc('tables', 'Hand-built sticky tables')],
    accessibility: [doc('tables', 'Accessibility')],
    related: ['table', 'data-table'],
  },
  {
    kind: 'component',
    slug: 'stepper',
    name: 'Stepper',
    description: 'The steps of a multi-step flow: which are done, which one is current and which are ahead.',
    examples: [
      { ref: 'navigation:Steps', title: 'Stepper', note: 'Continue grows the fill along the next bar; Back changes it at once.' },
      { ref: 'navigation:StepsOnTrack', title: 'On the track, with steps that can be chosen' },
      { ref: 'navigation:StepsVertical', title: 'Vertical, with the fields of the current step' },
      { ref: 'navigation:StepStates', title: 'States, optional, disabled and a custom indicator' },
      { ref: 'navigation:StepsNarrow', title: 'Narrow', note: 'With Previous and Next, which skip the disabled step; and the label alone.' },
    ],
    api: [file('Stepper.tsx', 'Stepper', 'Step')],
    guide: doc('stepper', 'Usage'),
    usage: [doc('stepper', 'Usage', 'Parts', 'Layouts', 'States', 'Narrow widths')],
    style: [doc('stepper', 'Motion')],
    accessibility: [doc('stepper', 'Accessibility')],
    related: ['tabs', 'progress-bar'],
  },
  {
    kind: 'component',
    slug: 'tabs',
    name: 'Tabs',
    description: 'The sections of a page; the chosen tab changes what the page shows.',
    examples: [{ ref: 'navigation:PageTabs', title: 'Tabs' }, { ref: 'navigation:TabVariants', title: 'Icons, disabled and small' }],
    api: [ui('Tabs')],
    guide: doc('controls', 'Tabs'),
    usage: [doc('controls', 'Two meanings, two roles')],
    accessibility: [doc('controls', 'Keyboard'), keys('App-wide keys')],
    related: ['segmented-switch'],
  },
  {
    kind: 'component',
    slug: 'text-input',
    name: 'Text input',
    description: 'Text fields with their label, hint, error and optional mark.',
    examples: [{ ref: 'inputs:TextInput', title: 'Text field' }, { ref: 'inputs:FieldStates', title: 'Every state' }, { ref: 'inputs:TextareaField', title: 'Text area: hint, error and disabled' }],
    api: [ui('Field', 'Input', 'Textarea')],
    guide: doc('controls', 'Text input'),
    related: ['select'],
  },
  {
    kind: 'component',
    slug: 'theme-switch',
    name: 'Theme switch',
    description: 'Light or dark: a sun that turns into a moon.',
    examples: [{ ref: 'extras:Theme', title: 'Theme switch' }],
    api: [file('ThemeSwitch.tsx', 'ThemeSwitch')],
    guide: doc('dark-mode', 'The switch control'),
    usage: [doc('dark-mode', 'The switch control', 'The switch', 'Choices')],
    accessibility: [doc('dark-mode', 'Accessibility')],
    related: ['themes'],
  },

  {
    kind: 'component',
    slug: 'toast',
    name: 'Toast',
    description: 'A short message after an action, at the bottom right, that goes away by itself.',
    examples: [{ ref: 'feedback:Toasts', title: 'Toasts', note: 'Success, error, warning, info, plain, with a description and with an action.' }],
    api: [],
    guide: doc('status', 'Toast'),
    usage: [doc('status', 'Toast')],
    style: [doc('status', 'Motion')],
    accessibility: [doc('status', 'Accessibility')],
    related: ['notice'],
  },

  {
    kind: 'component',
    slug: 'feed',
    name: 'Feed',
    description: 'Entries in time order that keep the newest in view: comments, a record\'s history, a log, a conversation.',
    examples: [
      { ref: 'feeds:CommentThread', title: 'Comment thread', note: 'Add a comment: the thread follows it. Copy shows on hover and focus.' },
      { ref: 'feeds:ActivityLog', title: 'Following new entries', note: 'Scroll up, then add an event: the log stays where you are and offers Jump to latest.' },
      { ref: 'feeds:EntryStates', title: 'Entries', note: 'With meta, continued, the person\'s own on the right, sending and not sent.' },
      { ref: 'feeds:WorkingDots', title: 'Dots', note: 'Read out only, and with the label shown.' },
    ],
    api: [file('Feed.tsx', 'FollowScroll', 'Entry', 'Dots')],
    guide: doc('feeds', 'Feed'),
    usage: [doc('feeds', 'Follow scroll', 'Entry', 'Dots')],
    style: [doc('feeds', 'Motion')],
    accessibility: [doc('feeds', 'Accessibility')],
    related: ['submit-field', 'markdown', 'avatar'],
  },
  {
    kind: 'component',
    slug: 'submit-field',
    name: 'Submit field',
    description: 'A text field with a send button that grows with its text: a comment box, a note, a question to ask.',
    examples: [{ ref: 'feeds:SubmitFieldStates', title: 'Note and question', note: 'The note sends on ⌘Enter or Ctrl+Enter. Send the question to see Stop.' }],
    api: [file('SubmitField.tsx', 'SubmitField')],
    guide: doc('feeds', 'Submit field'),
    usage: [doc('feeds', 'Submit field')],
    accessibility: [doc('feeds', 'Accessibility')],
    related: ['feed', 'text-input'],
  },
  {
    kind: 'component',
    slug: 'markdown',
    name: 'Markdown',
    description: 'Text written in Markdown, shown in the app\'s type, also while it is still arriving.',
    examples: [{ ref: 'text:MarkdownText', title: 'Every element' }, { ref: 'text:StreamingText', title: 'Text that is still arriving', note: 'A caret follows the text until it is complete.' }],
    api: [file('Markdown.tsx', 'Markdown')],
    guide: doc('text', 'Markdown'),
    usage: [doc('text', 'Markdown', 'Safety', 'Text that is still arriving')],
    accessibility: [doc('text', 'Accessibility')],
    related: ['feed', 'rich-text'],
  },
  {
    kind: 'component',
    slug: 'step-list',
    name: 'Step list',
    description: 'The steps of work that runs on its own, each with its status: an import, a checklist, a task in progress.',
    examples: [{ ref: 'details:ImportSteps', title: 'An import', note: 'Steps with content open to show more.' }, { ref: 'details:RunningSteps', title: 'Steps in progress' }],
    api: [file('StepList.tsx', 'StepList')],
    guide: doc('step-list', 'Usage'),
    usage: [doc('step-list', 'Usage', 'States')],
    style: [doc('step-list', 'Motion')],
    accessibility: [doc('step-list', 'Accessibility')],
    related: ['stepper', 'progress-bar'],
  },
  {
    kind: 'component',
    slug: 'drag-and-drop',
    name: 'Drag and drop',
    description: 'Reorder a list, move items between the groups of a board, and arrange the tiles of a grid, by pointer or keyboard.',
    examples: [
      { ref: 'drag:ReorderList', title: 'A list', note: 'Drag by the grip, or focus it and press Space, then the arrow keys. The menu moves a step without dragging.' },
      { ref: 'drag:TaskBoard', title: 'A board', note: 'Doing takes at most two tasks; it refuses a third.' },
      { ref: 'drag:TileLayout', title: 'A tile grid', note: 'Move a tile by its grip and resize it from its corner. The other tiles make room.' },
    ],
    api: [file('Sortable.tsx', 'SortableList', 'SortableItem', 'BoardColumn', 'Tiles', 'TileCard'), file('DragHandle.tsx', 'DragHandle', 'ResizeHandle')],
    guide: doc('drag-drop', 'Usage'),
    usage: [doc('drag-drop', 'Usage', 'Anatomy', 'Lists', 'Boards', 'Tile grid', 'States', 'Pointer', 'Known gaps')],
    style: [doc('drag-drop', 'Motion')],
    accessibility: [doc('drag-drop', 'Keyboard', 'Accessibility')],
    related: ['menu-button', 'data-table'],
  },
  {
    kind: 'component',
    slug: 'chip-group',
    name: 'Chip group',
    description: 'A row of pills to pick from, with one Tab stop: suggestions, quick filters, saved searches.',
    examples: [{ ref: 'choices:ChipGroups', title: 'Actions and toggles' }],
    api: [file('Choices.tsx', 'ChipGroup')],
    guide: doc('choices', 'Chip group'),
    usage: [doc('choices', 'Chip group')],
    accessibility: [doc('choices', 'Keyboard', 'Accessibility')],
    related: ['chip', 'option-group'],
  },
  {
    kind: 'component',
    slug: 'option-group',
    name: 'Option group',
    description: 'A question with a few explained answers, as radio or checkbox boxes; it can be asked once and lock.',
    examples: [{ ref: 'choices:OptionGroups', title: 'One answer and several' }, { ref: 'choices:AskedOnce', title: 'Asked once', note: 'Submit: the group shows the answer and locks.' }],
    api: [file('Choices.tsx', 'OptionGroup')],
    guide: doc('choices', 'Option group'),
    usage: [doc('choices', 'Option group')],
    accessibility: [doc('choices', 'Keyboard', 'Accessibility')],
    related: ['segmented-switch', 'inline-confirmation'],
  },
  {
    kind: 'component',
    slug: 'inline-confirmation',
    name: 'Inline confirmation',
    description: 'A confirmation in the page rather than a dialog, for an action that was proposed rather than started.',
    examples: [{ ref: 'choices:InlineConfirmations', title: 'Danger and default', note: 'Delete waits for its promise; Send shows what it covers.' }],
    api: [file('Confirm.tsx', 'ConfirmInline')],
    guide: doc('choices', 'Inline confirmation'),
    usage: [doc('choices', 'Inline confirmation')],
    accessibility: [doc('choices', 'Accessibility')],
    related: ['confirm-dialog'],
  },
  {
    kind: 'component',
    slug: 'field-list',
    name: 'Field list',
    description: 'The facts of one record as label and value pairs; in a card it is a record card.',
    examples: [{ ref: 'details:RecordCard', title: 'Record card' }],
    api: [file('Details.tsx', 'FieldList')],
    guide: doc('details', 'Field list'),
    usage: [doc('details', 'Field list')],
    accessibility: [doc('details', 'Accessibility')],
    related: ['card', 'side-panel'],
  },
  {
    kind: 'component',
    slug: 'link-list',
    name: 'Link list',
    description: 'Links with where each one goes: related records, attachments, the sources of a summary.',
    examples: [{ ref: 'details:Links', title: 'Numbered sources and records' }],
    api: [file('Details.tsx', 'LinkList')],
    guide: doc('details', 'Link list'),
    usage: [doc('details', 'Link list')],
    accessibility: [doc('details', 'Accessibility')],
    related: ['link', 'field-list'],
  },
  {
    kind: 'component',
    slug: 'disclosure',
    name: 'Disclosure',
    description: 'Content behind a labeled toggle: advanced settings, raw data, the working behind an answer.',
    examples: [{ ref: 'details:Disclosures', title: 'Closed and open' }],
    api: [file('Details.tsx', 'Disclosure')],
    guide: doc('details', 'Disclosure'),
    usage: [doc('details', 'Disclosure')],
    accessibility: [doc('details', 'Accessibility')],
    related: ['collapse'],
  },
  {
    kind: 'component',
    slug: 'copy-button',
    name: 'Copy button',
    description: 'Copies an id, a link or a text, and says it did.',
    examples: [{ ref: 'details:CopyButtons', title: 'Icon and labeled' }],
    api: [file('Details.tsx', 'CopyButton')],
    guide: doc('details', 'Copy button'),
    usage: [doc('details', 'Copy button')],
    accessibility: [doc('details', 'Accessibility')],
    related: ['button'],
  },
  {
    kind: 'component',
    slug: 'code-block',
    name: 'Code block',
    description: 'Code or data shown as written, with highlighting, line numbers, a file name and a copy button.',
    examples: [
      { ref: 'details:CodeBlocks', title: 'A JSON request', note: 'The copy button shows on hover or focus.' },
      { ref: 'details:CodeFile', title: 'A file with line numbers', note: 'Lines 5 and 6 are marked. The file name is a link. Selected code has a blue background.' },
      { ref: 'details:CodeConsole', title: 'Console tone', note: 'An excerpt numbered from line 12, dark in both themes.' },
      { ref: 'details:CodeWrapped', title: 'Wrapped, without a copy button' },
    ],
    api: [file('CodeBlock.tsx', 'CodeBlock')],
    guide: doc('details', 'Code block'),
    usage: [doc('details', 'Code block')],
    related: ['copy-button', 'markdown'],
  },
  {
    kind: 'component',
    slug: 'list-button',
    name: 'List button',
    description: 'A row of a side list that switches what the rest of the screen shows.',
    examples: [{ ref: 'details:ListButtons', title: 'Saved views', note: 'The current row has the accent tint and aria-current.' }],
    api: [file('Details.tsx', 'ListButton')],
    guide: doc('details', 'List button'),
    usage: [doc('details', 'List button')],
    accessibility: [doc('details', 'Accessibility')],
    related: ['link-list', 'tabs'],
  },

]

/** The components of the frame, listed under App shell and navigation instead of Components. */
const SHELL_SLUGS: readonly string[] = ['frameless-page', 'side-menu', 'header-navigation', 'breadcrumbs', 'account-menu', 'command-palette', 'shortcuts-dialog']

/** The components listed under Foundations instead of Components. */
const FOUNDATION_SLUGS: readonly string[] = ['grid', 'stack', 'surface', 'text', 'icon']

const componentOf = (slug: string): ComponentPage => COMPONENTS.find((c) => c.slug === slug)!

/** The group that lists a component page. */
const groupOf = (slug: string): string => (SHELL_SLUGS.includes(slug) ? 'app-shell' : FOUNDATION_SLUGS.includes(slug) ? 'foundations' : 'components')

/** The pages of App shell and navigation under their headings. */
const SHELL_SECTIONS: readonly Section[] = [
  { label: 'The frame', slugs: ['overview', 'layout', 'background', 'frameless-page'] },
  { label: 'Navigation', slugs: ['side-menu', 'header-navigation', 'breadcrumbs'] },
  { label: 'Account, search and keys', slugs: ['account-menu', 'command-palette', 'shortcuts-dialog'] },
]

/** The component pages under headings of related components. A test checks that each page is under one heading. */
const COMPONENT_SECTIONS: readonly Section[] = [
  { label: 'Actions', slugs: ['button', 'link', 'menu-button', 'copy-button', 'theme-switch'] },
  { label: 'Form inputs', slugs: ['text-input', 'select', 'multi-select', 'checkbox', 'switch', 'segmented-switch', 'file-input', 'color-input', 'rich-text', 'chip-group', 'option-group'] },
  { label: 'Feeds and text', slugs: ['feed', 'submit-field', 'markdown'] },
  { label: 'Dates', slugs: ['date-picker', 'time-picker', 'date-range', 'month-switcher', 'slide-text'] },
  { label: 'Tables', slugs: ['table', 'data-table', 'sticky-table', 'pagination'] },
  { label: 'Search and filter', slugs: ['search', 'filters', 'sort-and-group'] },
  { label: 'Numbers and charts', slugs: ['figure', 'stat', 'summary-bar', 'progress-bar', 'bar-list'] },
  { label: 'Labels and people', slugs: ['badge', 'chip', 'tag', 'kbd', 'avatar', 'person'] },
  { label: 'Feedback', slugs: ['notice', 'toast', 'loading', 'empty-state', 'error-state', 'step-list'] },
  { label: 'Dialogs and panels', slugs: ['modal', 'confirm-dialog', 'inline-confirmation', 'side-panel'] },
  { label: 'Steps and tabs', slugs: ['tabs', 'stepper'] },
  { label: 'Layout', slugs: ['card', 'page-header', 'collapse', 'disclosure', 'field-list', 'link-list', 'list-button', 'code-block'] },
  { label: 'Arranging', slugs: ['drag-and-drop'] },
]

export const GROUPS: readonly Group[] = [
  {
    id: 'getting-started',
    label: 'Getting started',
    description: 'What Drawing Book is and how this site is put together.',
    pages: [
      { kind: 'article', slug: 'about', name: 'About', description: 'The principles behind every component.', docs: [{ file: 'README.md', sections: ['intro', 'Principles', 'How a component is made'] }] },
      { kind: 'article', slug: 'this-site', name: 'Using this site', description: 'Where each page gets its content, and how to add a component.', body: 'this-site' },
    ],
  },
  {
    id: 'foundations',
    label: 'Foundations',
    description: 'The tokens every component is built from: color, type, shape, elevation, icons and motion; and the grid that places them on a page.',
    pages: [
      { kind: 'article', slug: 'color', name: 'Color', description: 'Every color token, its role, and its value in the light and dark themes.', guide: doc('foundations', 'Color'), body: 'color', examples: [{ ref: 'foundations:ColorTokens', title: 'Color tokens on a card' }] },
      { kind: 'article', slug: 'typography', name: 'Typography', description: 'Eight sizes and two families; weights 400, 500 and 600.', guide: doc('foundations', 'Typography'), body: 'typography', examples: [{ ref: 'foundations:TypeScale', title: 'Type in a record header', note: 'Set with Text and Heading; see Text and heading for their props.' }] },
      { kind: 'article', slug: 'shape-and-elevation', name: 'Shape and elevation', description: 'Corner radii and shadows.', guide: doc('foundations', 'Shape and elevation'), body: 'shape', examples: [{ ref: 'foundations:Elevation', title: 'Corners and shadows' }] },
      { kind: 'article', slug: 'motion', name: 'Motion', description: 'How things move, and the animation classes of the base styles.', guide: doc('motion-loading', 'Usage'), examples: [{ ref: 'navigation:SlidingText', title: 'Slide text' }, { ref: 'feedback:Skeletons', title: 'Skeletons' }], body: 'motion', docs: [{ file: 'motion-loading.md', sections: ['Principles', 'Page change', 'Month, tab and filter changes', 'Figures and charts', 'Table rows'] }] },
      { kind: 'article', slug: 'themes', name: 'Themes', description: 'The light and dark themes and the rules that keep both readable.', guide: doc('dark-mode', 'Usage'), components: ['theme-switch'], examples: [{ ref: 'extras:Theme', title: 'Theme switch' }], docs: [{ file: 'dark-mode.md', sections: ['How it works', 'Colors', 'Background glow', 'Tokens for the cases a theme would otherwise break', 'Colors that come from data', 'Charts', 'Checks', 'Known gaps'] }] },
      ...FOUNDATION_SLUGS.map(componentOf),
    ],
  },
  {
    id: 'app-shell',
    label: 'App shell and navigation',
    description: 'The frame around every page: its layouts and background, the side menu and header bar, the account menu, search and keys.',
    pages: [
      { kind: 'article', slug: 'overview', name: 'Overview', description: 'What AppShell draws, its props and the menu items, and the reasons behind its design.', guide: doc('app-shell', 'Usage'), components: ['side-menu', 'header-navigation', 'frameless-page', 'breadcrumbs', 'account-menu', 'command-palette', 'shortcuts-dialog'], docs: [{ file: 'app-shell.md', sections: ['intro', 'Usage', 'Why this design', 'Sources'] }], examples: [{ ref: 'shell:SideMenu', title: 'App shell', note: 'The sample app in a frame. ⌘B or Ctrl+B in the frame folds the menu.' }] },
      { kind: 'article', slug: 'layout', name: 'Layout', description: 'The seven layouts of the frame: side menus, header bars, a header over a side menu, and none.', guide: doc('app-shell', 'Layout'), components: ['side-menu', 'header-navigation'], docs: [{ file: 'app-shell.md', sections: ['Layout', 'Page width'] }], examples: [LAYOUT_EXAMPLE, WIDTH_EXAMPLE] },
      { kind: 'article', slug: 'background', name: 'Background', description: 'What is drawn on the canvas behind the frame: a glow, plain, a wash, dots or a grid.', guide: doc('app-shell', 'Background'), components: ['side-menu', 'header-navigation'], docs: [{ file: 'app-shell.md', sections: ['Background'] }], examples: [BACKGROUND_EXAMPLE] },
      ...SHELL_SLUGS.map(componentOf),
    ],
    sections: SHELL_SECTIONS,
  },
  {
    id: 'components',
    label: 'Components',
    description: 'The shared components of the front end, each with its guidance, tokens, code and accessibility.',
    pages: COMPONENTS.filter((c) => groupOf(c.slug) === 'components'),
    sections: COMPONENT_SECTIONS,
  },
  {
    id: 'patterns',
    label: 'Patterns',
    description: 'How components come together on a page.',
    pages: [
      { kind: 'article', slug: 'page-layout', name: 'Page layout', description: 'Where each control sits on a page.', guide: doc('page-layout', 'Usage'), components: ['page-header', 'search', 'filters', 'sort-and-group', 'data-table', 'side-panel'], examples: [{ ref: 'data:Header', title: 'Page header' }, { ref: 'tables:FullDataTable', title: 'List with its toolbar' }], docs: [{ file: 'page-layout.md' }] },
      { kind: 'article', slug: 'states', name: 'Empty, error and loading', description: 'What a page shows while it has nothing, fails or waits.', guide: doc('states', 'Usage'), components: ['empty-state', 'error-state', 'loading'], docs: [{ file: 'states.md', sections: ['intro', 'Order', 'Empty', 'Error', 'Loading', 'Why this design'] }], examples: [{ ref: 'feedback:EmptyStates', title: 'Empty states' }, { ref: 'feedback:ErrorStates', title: 'Error states' }] },
      { kind: 'article', slug: 'filtering', name: 'Search, filter and sort', description: 'The toolbar of a list: search, Filters, Sort & group and the chips of what is on.', guide: doc('controls', 'Search, filter and sort'), components: ['search', 'filters', 'sort-and-group', 'chip'], docs: [{ file: 'controls.md', sections: ['Search bar', 'Filters', 'Sort and group panel', 'Toolbar popover', 'Loading after a switch'] }], examples: [{ ref: 'navigation:Filters', title: 'Filters' }, { ref: 'navigation:SortAndGroup', title: 'Sort and group' }] },
      { kind: 'article', slug: 'keyboard', name: 'Keyboard', description: 'The app-wide keys and the rules every key handler follows.', guide: doc('keyboard', 'Usage'), components: ['kbd', 'shortcuts-dialog', 'command-palette'], examples: [{ ref: 'shell:Shortcuts', title: 'Shortcuts dialog' }, { ref: 'actions:KeyHints', title: 'Key hints' }], docs: [{ file: 'keyboard.md' }] },
      { kind: 'article', slug: 'dashboard', name: 'Dashboard', description: 'A home page put together from cards, stats, progress and bar lists.', guide: doc('dashboard', 'Usage'), components: ['grid', 'card', 'stat', 'figure', 'progress-bar', 'bar-list'], examples: [{ ref: 'layout:GridDashboard', title: 'Layout' }, { ref: 'data:Stats', title: 'Stats' }, { ref: 'data:CardStates', title: 'Card states' }, { ref: 'data:ProgressBar', title: 'Progress' }, { ref: 'data:RankedBars', title: 'Bar list' }], docs: [{ file: 'dashboard.md' }] },
      { kind: 'article', slug: 'conversation', name: 'Conversation', description: 'A conversation made of the feed parts: entries, Markdown replies, suggestions and the submit field.', guide: doc('feeds', 'In a conversation'), components: ['feed', 'markdown', 'submit-field', 'chip-group'], docs: [{ file: 'feeds.md', sections: ['In a conversation'] }], examples: [{ ref: 'feeds:Conversation', title: 'Conversation', note: 'Pick a question: the reply arrives a few characters at a time.' }] },
      { kind: 'article', slug: 'data-visualization', name: 'Data visualization', description: 'Chart colors, donut, bars, bar list, tags and dots.', guide: doc('data', 'Usage'), components: ['bar-list', 'tag', 'progress-bar', 'stat'], examples: [{ ref: 'data:RankedBars', title: 'Bar list' }, { ref: 'data:GraphTones', title: 'Graph tones' }, { ref: 'data:Dots', title: 'Dots' }], docs: [{ file: 'data.md' }] },
    ],
  },
  {
    id: 'agents',
    label: 'Agents',
    description: 'Connecting an agent that speaks AG-UI, and the components it can show in its replies.',
    pages: [
      { kind: 'article', slug: 'ag-ui', name: 'AG-UI', description: 'An agent that speaks AG-UI, drawn with these components: replies, tool calls, plans and questions.', guide: doc('agents', 'Usage'), components: ['feed', 'markdown', 'submit-field', 'step-list', 'option-group'], docs: [{ file: 'agents.md', sections: ['intro', 'Setup', 'How a reply is drawn', 'Accessibility', 'Why this design', 'Sources'] }], examples: [{ ref: 'agent:AgentConversation', title: 'A scripted agent', note: 'A local agent answers from a script, as a stream of AG-UI events. Try each question; the replies offer more.' }] },
      { kind: 'article', slug: 'catalog', name: 'Component catalog', description: 'The components an agent can show, as AG-UI tools, and how to add an app\'s own.', guide: doc('agents', 'Catalog'), components: ['stat', 'table', 'field-list', 'notice', 'option-group'], docs: [{ file: 'agents.md', sections: ['Catalog'] }], examples: [
        {
          ref: 'agent:FigureTools',
          title: 'Every tool',
          note: 'Each tool of the default catalog, drawn from its example arguments as a call from the agent would be. The questions can be answered.',
          variants: [
            { ref: 'agent:FigureTools', label: 'Figures', description: 'Stats, trends, bars, comparisons and goals' },
            { ref: 'agent:RecordTools', label: 'Records', description: 'Tables, lists, one record, people, history, tasks, tags and links' },
            { ref: 'agent:MessageTools', label: 'Messages and next steps', description: 'Notices, empty results, actions and suggested replies' },
            { ref: 'agent:QuestionTools', label: 'Questions', description: 'Options, a form and a confirmation' },
          ],
        },
        { ref: 'agent:OwnTool', title: 'An app\'s own tool', note: 'show_order is added to the default catalog and draws the app\'s own record card.' },
      ] },
      { kind: 'article', slug: 'activities', name: 'Activities', description: 'Plans and searches the agent sends as progress, and how each type is drawn.', guide: doc('agents', 'Activities'), components: ['step-list', 'progress-bar'], docs: [{ file: 'agents.md', sections: ['Activities'] }], examples: [{ ref: 'agent:OwnActivity', title: 'An app\'s own activity type', note: 'IMPORT is drawn as a progress bar that follows the agent\'s deltas.' }] },
      { kind: 'article', slug: 'custom-layout', name: 'Building another layout', description: 'The hook, the reducer and the parts, for a conversation laid out another way.', guide: doc('agents', 'Building another layout'), components: ['side-panel', 'modal', 'submit-field', 'feed'], docs: [{ file: 'agents.md', sections: ['Building another layout', 'Layouts'] }], examples: [
        { ref: 'agent:AssistantPanel', title: 'Beside a list', note: 'AgentChat in an inline SidePanel next to the page\'s content. Close it and open it again from the card.' },
        { ref: 'agent:AssistantSheet', title: 'In a sheet', note: 'Opened from a button, over the page, for narrow screens or pages without room.' },
        { ref: 'agent:AskBox', title: 'One answer in a card', note: 'useAgent with a SubmitField and the latest answer only, for a dashboard. The working (plans, reasoning) is left out.' },
        {
          ref: 'agent:Conversations',
          title: 'A list of conversations',
          note: 'One agent per conversation, started with its earlier messages. Switching keeps each one\'s messages; New conversation starts an empty one.',
          variants: [
            { ref: 'agent:Conversations', label: 'Side list', description: 'Titles and dates beside the conversation' },
            { ref: 'agent:ConversationTabs', label: 'Tabs', description: 'A few open conversations over it' },
            { ref: 'agent:ConversationMenu', label: 'Menu', description: 'A narrow panel with a menu in its header' },
          ],
        },
      ] },
    ],
  },
]

/** The section heading a page is under in the side menu, if its group has headings. */
export const sectionOf = (group: Group, slug: string): Section | undefined => group.sections?.find((s) => s.slugs.includes(slug))

/** The page at a group and slug. */
export const findPage = (group: string, slug: string): { group: Group; page: Page } | null => {
  const g = GROUPS.find((x) => x.id === group)
  const page = g?.pages.find((p) => p.slug === slug)
  return g && page ? { group: g, page } : null
}

/** The address of a page. */
export const pagePath = (group: string, slug: string): string => `/${group}/${slug}`

/** The sections that the tabs of a component page (removed) became, so their old addresses open the page there. */
export const OLD_TABS: Readonly<Record<string, string>> = { usage: '', style: 'tokens', code: 'code-examples', accessibility: 'accessibility' }

/** Where a component page lives, by slug, for "Related" links. */
export const componentBySlug = (slug: string): ComponentPage | undefined => COMPONENTS.find((c) => c.slug === slug)

/** The address of a component page, in whichever group lists it. */
export const componentPath = (slug: string): string => pagePath(groupOf(slug), slug)

/** Pages that moved out of Components and Patterns, by their old group and slug, so old links still open them. */
export const MOVED: Readonly<Record<string, string>> = {
  'patterns/app-shell': pagePath('app-shell', 'overview'),
  'foundations/icons': componentPath('icon'),
  ...Object.fromEntries([...SHELL_SLUGS, ...FOUNDATION_SLUGS].map((slug) => [`components/${slug}`, componentPath(slug)])),
}

/** The page that shows a doc, for links between docs; with an anchor, the page that shows that section of it. */
export function pageForDoc(path: string, anchor?: string): string | null {
  if (anchor) {
    const names = (p: Page): DocRef[] => (p.kind === 'component' ? [p.guide, ...(p.usage ?? [])] : [...(p.guide ? [p.guide] : []), ...(p.docs ?? [])])
    // The page whose guide is the section, then any page that shows it
    for (const pick of [(p: Page) => (p.guide ? [p.guide] : []), names]) {
      for (const g of GROUPS) {
        for (const p of g.pages) {
          if (pick(p).some((r) => r.file === path && r.sections?.some((s) => slugify(s) === anchor))) return pagePath(g.id, p.slug)
        }
      }
    }
  }
  for (const g of GROUPS) {
    for (const p of g.pages) {
      const refs = p.kind === 'component' ? [...(p.usage ?? [])] : [...(p.docs ?? [])]
      if (refs.some((r) => r.file === path && !r.sections?.length)) return pagePath(g.id, p.slug)
    }
  }
  for (const g of GROUPS) {
    for (const p of g.pages) {
      const refs = p.kind === 'component' ? [...(p.usage ?? [])] : [...(p.docs ?? [])]
      if (refs.some((r) => r.file === path)) return pagePath(g.id, p.slug)
    }
  }
  return null
}
