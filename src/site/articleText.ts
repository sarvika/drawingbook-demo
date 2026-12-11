// The text of the pages with a body of their own (articles.tsx). The pages and their Markdown versions
// (pageMarkdown.ts) both read it from here.

export const COLOR_INTRO =
  'Colors are named by job, not by hue. Use them as Tailwind classes (`bg-surface`, `text-muted`, `ring-accent/40`) or as `var(--color-…)` in CSS. Each group below is the comment written above it in `tokens.css` of @sarvika/drawingbook; the dark value is the one the dark theme sets.'

export const TYPE_SCALE_NOTE = 'Use the class, never a pixel size. Nothing is smaller than 12px.'

export const CORNERS_NOTE = 'Chip for badges and checkboxes, control for inputs and dialogs, item for buttons and menu rows, float for cards, pill for search fields, tags and filter chips. Circles use rounded-full.'

export const ELEVATION_NOTE = 'Cards use shadow-card and no border line, menus shadow-menu, dialogs shadow-dialog. In the dark theme shadows turn into a faint light edge.'

export const ICON_SIZES_NOTE = 'Lucide icons, sized with size-* classes to match the text beside them. 16px is the default.'

/** The icon sizes the components use, and where. */
export const ICON_SIZES = [
  { cls: 'size-2.5', px: 10, use: 'Small badges' },
  { cls: 'size-3', px: 12, use: 'Badges, checkmarks in lists' },
  { cls: 'size-3.5', px: 14, use: 'Small buttons, chevrons beside a label' },
  { cls: 'size-4', px: 16, use: 'Buttons, menu rows, card titles' },
  { cls: 'size-5', px: 20, use: 'Menu and search buttons of the header bar' },
] as const

export const ICON_STROKES_NOTE = 'Navigation draws icons a little lighter than the rest, so a long menu reads calmly.'

/** The stroke widths the components use, and where. */
export const ICON_STROKES = [
  { width: 1.6, use: 'Side menu, header bar, account menu' },
  { width: 1.9, use: 'Menu items, card titles' },
  { width: 2, use: 'Lucide\'s default: buttons, badges, status marks' },
] as const

export const ICON_COLORS_NOTE = 'Icons draw in currentColor, so a text color class sets them. Use a token, never a hex value.'

/** The text colors icons take, and when. */
export const ICON_COLORS = [
  { cls: 'text-icon', use: 'Navigation, gray badges' },
  { cls: 'text-subtle', use: 'Menus, card titles' },
  { cls: 'text-accent', use: 'The current page, the accent tone' },
  { cls: 'text-ok', use: 'Done, paid' },
  { cls: 'text-warn', use: 'Needs attention' },
  { cls: 'text-bad', use: 'Failed, danger' },
] as const

export const MOTION_NOTE = 'Defined in the base styles of @sarvika/drawingbook. All of them stop under reduced motion.'

/** The animation classes of the base styles and what each is for. */
export const MOTION = [
  { cls: 'pop-in', use: 'Menus and lists opening' },
  { cls: 'fade-in', use: 'Content appearing' },
  { cls: 'dialog-in', use: 'Dialogs opening' },
  { cls: 'page-in', use: 'A page after navigation' },
  { cls: 'card-enter', use: 'Cards on first load' },
  { cls: 'row-in', use: 'Table rows, one after another' },
  { cls: 'step-in-next', use: 'A stepper moving forward' },
  { cls: 'step-in-prev', use: 'A stepper moving back' },
  { cls: 'nudge-down', use: 'Pointing at something below' },
  { cls: 'shake', use: 'A value that was refused' },
] as const

/** "Where the content comes from" on Using this site. Links to pages of the site are root paths. */
export const SOURCES = `Nothing on this site is written twice. Each part comes from the place it is kept:

- Every page has the same order: **Components** (a live demo, or the components a pattern is built from), **When to use**, **Code examples**, **Do's and don'ts**, then the rest of the guidance, **Props**, **Tokens** and **Accessibility**.
- **When to use**, **Do's and don'ts**, the guidance and **Accessibility** are sections of the design docs of @sarvika/drawingbook (\`docs/\`). When to use, Do and Don't are the \`### When to use\`, \`### Do\` and \`### Don't\` subsections of the doc section a page names as its \`guide\`.
- **Live demos** are the components of @sarvika/drawingbook, rendered with sample data.
- **Code examples** show each example as it is written in \`src/examples\` of this site. **Props** are read from the declarations in the component file.
- **Tokens** lists the tokens the classes of the component use, with their light and dark values from \`tokens.css\`.
- The [App shell and navigation](/app-shell/overview) pages show AppShell in a frame, with a sample brand, person and pages.
- The sources and docs come from \`@sarvika/drawingbook/meta.json\`, which the package build writes.
- Every page is also served as Markdown: add \`.md\` to its address, such as \`/components/select.md\`. \`/llms.txt\` lists them all.`

export const ADDING_NOTE = 'Write the doc section with its When to use, Do and Don\'t subsections and an example, then list the page in the registry. A test fails when a page names a doc section, example or component that does not exist, or when its guide section lacks one of the three subsections.'

export const ADDING = `// 1. The component in @sarvika/drawingbook: src/components, exported from src/index.ts, with a doc section in docs/
//    that ends with ### When to use, ### Do and ### Don't
// 2. An example in drawingbook-demo: src/examples/<family>.tsx
export function Ratings() {
  const [value, setValue] = useState(3)
  return <Rating value={value} onChange={setValue} />
}

// 3. A page in drawingbook-demo: src/site/registry.ts, under Components
{
  kind: 'component',
  slug: 'rating',
  name: 'Rating',
  description: 'One line on what it is for.',
  examples: [{ ref: 'inputs:Ratings', title: 'Rating' }],
  api: [ui('Rating')],
  guide: doc('controls', 'Rating'),            // a ## section of docs/controls.md
  accessibility: [doc('controls', 'Accessibility')],
}

// 4. Its slug under a heading of COMPONENT_SECTIONS in the same file
{ label: 'Form inputs', slugs: [..., 'rating'] },`

/** The first sentence of a group's comment, as its heading. */
export const groupTitle = (note: string, i: number) => (note ? note.split(/[.:;]/)[0]?.trim() || `Group ${i + 1}` : `Group ${i + 1}`)
