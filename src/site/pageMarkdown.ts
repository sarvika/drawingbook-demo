// Every page of the site as Markdown, for language models and other readers of plain text: /components/select is also
// served as /components/select.md, the home page as /index.md, and /llms.txt lists them all. The Vite config serves
// these files in development and writes them into the build. This module imports no React, so it can be loaded on its
// own at build time.
import { docMarkdown, guideParts, practices, type DocRef } from './docs'
import { importLines, markdownUrl, resolveDocLink } from './helpers'
import { LIBRARY } from './meta'
import { GROUPS, componentBySlug, componentPath, pagePath, sectionOf, type ApiRef, type ArticlePage, type ComponentPage, type ExampleRef, type Group, type Page } from './registry'
import { componentProps, componentSource, exampleCode, styleSource } from './source'
import { DARK, TOKENS, themeValues } from './themeTokens'
import { tokensUsed, type TokenUse } from '../tokens'
import { ADDING, ADDING_NOTE, COLOR_INTRO, CORNERS_NOTE, ELEVATION_NOTE, ICON_COLORS, ICON_COLORS_NOTE, ICON_SIZES, ICON_SIZES_NOTE, ICON_STROKES, ICON_STROKES_NOTE, MOTION, MOTION_NOTE, SOURCES, TYPE_SCALE_NOTE, groupTitle } from './articleText'

const EXAMPLE_SOURCES = import.meta.glob('../examples/*.tsx', { eager: true, query: '?raw', import: 'default' }) as Record<string, string>

/** The site's base path without its trailing slash: empty at the root of a domain. */
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '')

export { markdownUrl }

const code = (text: string, language = 'tsx') => `\`\`\`${language}\n${text}\n\`\`\``

/** Inline code; text with a backtick is fenced with two. */
const ic = (text: string) => (text.includes('`') ? `\`\` ${text} \`\`` : `\`${text}\``)

const cell = (text: string) => text.replace(/\s*\n\s*/g, ' ').replace(/\|/g, '\\|')

function table(head: readonly string[], rows: readonly (readonly string[])[]): string {
  return [`| ${head.join(' | ')} |`, `| ${head.map(() => '---').join(' | ')} |`, ...rows.map((r) => `| ${r.map(cell).join(' | ')} |`)].join('\n')
}

/** Calls `fn` on each line outside fenced code. */
function outsideFences(md: string, fn: (line: string) => string): string {
  let fenced = false
  return md
    .split('\n')
    .map((line) => {
      if (line.startsWith('```')) {
        fenced = !fenced
        return line
      }
      return fenced ? line : fn(line)
    })
    .join('\n')
}

/** Moves every heading down `levels` levels, so a doc's ## sections sit under the page's own headings. */
const demote = (md: string, levels: number) => outsideFences(md, (line) => (/^#{1,5}\s/.test(line) ? `${'#'.repeat(levels)}${line}` : line))

/** Links to other docs lead to the Markdown version of the page that shows them; root paths are pages of the site. */
const linksToMarkdown = (md: string) =>
  outsideFences(md, (line) =>
    line.replace(/\]\(([^)\s]+)\)/g, (whole, href: string) => {
      // A root path without a file extension is a page; one with an extension is already a file, such as a .md
      if (href.startsWith('/') && !href.startsWith('//')) return /\.\w+$/.test(href.split('#')[0] ?? '') ? whole : `](${markdownUrl(href)})`
      const target = resolveDocLink(href)
      if (!('to' in target)) {
        return whole
      }

      const [path = '', hash] = target.to.split('#')
      return `](${markdownUrl(path)}${hash ? `#${hash}` : ''})`
    }),
  )

/** Doc sections, under headings `levels` deeper than the doc wrote them. */
function docs(refs: readonly DocRef[] | undefined, levels: number): string {
  return demote((refs ?? []).map(docMarkdown).filter(Boolean).join('\n\n'), levels)
}

/** An example's title, note and code; an example with variants has its code once per variant. */
function exampleBlock(ex: ExampleRef, level: number): string {
  const h = '#'.repeat(level)
  const source = (ref: string) => {
    const [file = '', name = ''] = ref.split(':')
    return exampleCode(EXAMPLE_SOURCES[`../examples/${file}.tsx`] ?? '', name)
  }

  const parts = [`${h} ${ex.title}`]
  if (ex.note) {
    parts.push(ex.note)
  }

  if (ex.variants) {
    for (const v of ex.variants) parts.push(`${h}# ${v.label}${v.description ? ` (${v.description})` : ''}`, code(source(v.ref)))
  } else {
    parts.push(code(source(ex.ref)))
  }
  return parts.join('\n\n')
}

function propsBlock(file: string, name: string): string {
  const info = componentProps(componentSource(file) ?? '', name)
  const parts = [`### \`${name}\``]
  if (!info) {
    return [...parts, `The props could not be read; see \`${file}\`.`].join('\n\n')
  }

  if (info.props.length === 0 && info.extends.length === 0) {
    return [...parts, 'No props.'].join('\n\n')
  }

  if (info.props.length > 0) {
    parts.push(table(['Prop', 'Type', 'Required', 'Default', 'Description'], info.props.map((p) => [ic(p.name), ic(p.type), p.optional ? 'No' : 'Yes', p.default ? ic(p.default) : '', p.description ?? ''])))
  }

  if (info.extends.length > 0) {
    parts.push(`Also takes the props of ${info.extends.map((e) => `\`${e}\``).join(', ')}.`)
  }

  return parts.join('\n\n')
}

const KIND_LABEL: Record<TokenUse['kind'], string> = { color: 'Color', text: 'Type size', radius: 'Corner', shadow: 'Shadow' }

function tokensBlock(page: ComponentPage): string {
  const names = page.api.flatMap((a) => a.names).map((n) => `\`${n}\``).join(', ')
  const intro = `The design tokens behind the classes in the source of ${names}, read from the component files. Values are those of tokens.css in each theme.`
  if (page.api.length === 0) {
    return `${intro}\n\nThis component comes from a library and is styled through options; see Usage.`
  }

  const source = page.api.flatMap((a) => a.names.map((n) => styleSource(componentSource(a.file) ?? '', n))).join('\n')
  const used = tokensUsed(source, TOKENS)

  if (used.length === 0) {
    return `${intro}\n\nThe classes of this component use no tokens directly.`
  }

  return `${intro}\n\n${table(
    ['Token', 'Kind', 'Classes', 'Light', 'Dark'],
    used.map((u) => {
      const v = themeValues(u.token)
      return [`\`${u.token.name}\``, KIND_LABEL[u.kind], u.classes.map((c) => `\`${c}\``).join(' '), `\`${v.light}\``, DARK.has(u.token.name) ? `\`${v.dark}\`` : 'Same']
    }),
  )}`
}

/** The guide section first, unless the other refs already show it. */
function withGuide(guide: DocRef | undefined, refs: readonly DocRef[] = []): DocRef[] {
  const name = guide?.sections?.[0]
  if (!guide || !name) {
    return [...refs]
  }

  return refs.some((r) => r.file === guide.file && (!r.sections || r.sections.includes(name))) ? [...refs] : [guide, ...refs]
}

const whenToUse = (guide: DocRef) => ['## When to use', guideParts(guide)['When to use']].join('\n\n')

const dosAndDonts = (guide: DocRef) =>
  ["## Do's and don'ts", table(['Guidance', 'Practice'], practices(guide).map((p) => [p.kind === 'do' ? 'Do' : "Don't", p.text]))].join('\n\n')

function codeExamples(examples: readonly ExampleRef[], api: readonly ApiRef[] = []): string {
  if (examples.length === 0) {
    return ''
  }

  const parts = ['## Code examples']
  if (api.length > 0) {
    parts.push('From the package, after `npm install @sarvika/drawingbook`. Import the styles once, too: see About.', code(importLines(api)))
  }

  parts.push(examples.map((ex) => exampleBlock(ex, 3)).join('\n\n'))
  return parts.join('\n\n')
}

const componentLinks = (slugs: readonly string[]) =>
  slugs.map(componentBySlug).filter((p): p is ComponentPage => !!p).map((p) => `- [${p.name}](${markdownUrl(componentPath(p.slug))}): ${p.description}`).join('\n')

/** A component page in the order of the site: components, when to use, code examples, do's and don'ts, then the rest. */
function componentContent(page: ComponentPage): string {
  const names = page.api.flatMap((a) => a.names)
  const parts = ['## Components', names.length > 0 ? names.map((n) => `\`${n}\``).join(', ') : '', whenToUse(page.guide), codeExamples(page.examples, page.api), dosAndDonts(page.guide), docs(withGuide(page.guide, page.usage), 0), page.body ? articleBody(page.body) : '']
  if (page.api.length > 0) parts.push('## Props', 'Read from the declarations in the component files.', page.api.flatMap((a) => a.names.map((n) => propsBlock(a.file, n))).join('\n\n'))
  parts.push('## Tokens', tokensBlock(page), docs(page.style, 0))
  parts.push(page.accessibility?.length ? docs(page.accessibility, 0) : `## Accessibility\n\nThe design docs have no notes for this component yet. It follows the rules every component follows: see [Keyboard](${markdownUrl(pagePath('patterns', 'keyboard'))}).`)
  const related = componentLinks(page.related ?? [])
  if (related) parts.push('## Related', related)
  return parts.filter(Boolean).join('\n\n')
}

/** The Markdown of a body of its own (articles.tsx), under ## headings. */
function articleBody(key: string): string {
  switch (key) {
    case 'color':
      return [
        COLOR_INTRO,
        ...TOKENS.colors.map((g, i) => {
          const rows = g.tokens.map((t) => {
            const v = themeValues(t)
            return [`\`${t.name}\``, `\`bg-${t.name.replace('--color-', '')}\``, `\`${v.light}\``, `\`${v.dark}\``]
          })

          return [
            `## ${groupTitle(g.note, i)}`,
            g.note,
            table(['Token', 'Class', 'Light', 'Dark'], rows)
          ].filter(Boolean).join('\n\n')
        }),
      ].join('\n\n')

    case 'typography':
      return [
        '## Type scale',
        TYPE_SCALE_NOTE,
        table(['Class', 'Token', 'Size'], TOKENS.text.map((t) => [`\`${t.name.replace('--', '')}\``, `\`${t.name}\``, `\`${t.value}\``])),
        '## Families and weights',
        'Weights: regular 400, medium 500, semibold 600.',
        table(['Token', 'Value'], TOKENS.font.map((t) => [`\`${t.name}\``, `\`${t.value}\``])),
      ].join('\n\n')

    case 'shape':
      return [
        '## Corners',
        CORNERS_NOTE,
        table(['Class', 'Token', 'Value'], TOKENS.radius.map((t) => [`\`rounded-${t.name.replace('--radius-', '')}\``, `\`${t.name}\``, `\`${t.value}\``])),
        '## Elevation',
        ELEVATION_NOTE,
        table(['Class', 'Token', 'Light', 'Dark'], TOKENS.shadow.map((t) => {
          const v = themeValues(t)
          return [`\`shadow-${t.name.replace('--shadow-', '')}\``, `\`${t.name}\``, `\`${v.light}\``, `\`${v.dark}\``]
        })),
      ].join('\n\n')

    case 'icons':
      return [
        '## Sizes',
        ICON_SIZES_NOTE,
        table(['Class', 'Size', 'Where'], ICON_SIZES.map((s) => [`\`${s.cls}\``, `${s.px}px`, s.use])),
        '## Stroke width',
        ICON_STROKES_NOTE,
        table(['Width', 'Where'], ICON_STROKES.map((s) => [`\`${s.width}\``, s.use])),
        '## Color',
        ICON_COLORS_NOTE,
        table(['Class', 'When'], ICON_COLORS.map((c) => [`\`${c.cls}\``, c.use])),
      ].join('\n\n')

    case 'motion':
      return [
        '## Animation classes',
        MOTION_NOTE,
        table(['Class', 'Use'], MOTION.map((m) => [`\`.${m.cls}\``, m.use]))
      ].join('\n\n')

    case 'this-site':
      return [
        '## Where the content comes from',
        SOURCES,
        '## Adding a component',
        ADDING_NOTE,
        code(ADDING)
      ].join('\n\n')

    default:
      return ''
  }
}

function articleContent(page: ArticlePage): string {
  const body = page.body ? articleBody(page.body) : ''
  const examples = page.examples ?? []
  if (!page.guide) {
    const parts = [docs(page.docs, 0), body]
    if (examples.length) parts.push('## Examples', examples.map((ex) => exampleBlock(ex, 3)).join('\n\n'))
    return parts.filter(Boolean).join('\n\n')
  }
  const components = componentLinks(page.components ?? [])
  return [
    components ? `## Components\n\n${components}` : body,
    whenToUse(page.guide),
    codeExamples(examples),
    dosAndDonts(page.guide),
    docs(withGuide(page.guide, page.docs), 0),
    components ? body : '',
  ].filter(Boolean).join('\n\n')
}

/** The title block of a page: its name, description, where it sits and its other addresses. */
function header(group: Group, page: Page, title: string, path: string): string {
  const where = [group.label, sectionOf(group, page.slug)?.label].filter(Boolean).join(' › ')
  const lines = [`# ${title}`, `> ${page.description}`, `Section: ${where}. Page: ${BASE}${path}.`]
  if (page.kind === 'component') {
    const sources = [...new Set(page.api.map((a) => a.file))]
    if (sources.length > 0) lines.push(`Source: ${sources.map((s) => `\`drawingbook-react/src/${s}\``).join(', ')}.`)
  }
  return lines.join('\n\n')
}

const finish = (md: string) => `${linksToMarkdown(md).replace(/\n{3,}/g, '\n\n').trim()}\n`

function homeMarkdown(): string {
  const groups = GROUPS.map((g) => [`## ${g.label}`, g.description, g.pages.map((p) => `- [${p.name}](${markdownUrl(pagePath(g.id, p.slug))}): ${p.description}`).join('\n')].join('\n\n'))
  return finish(
    [
      '# Drawing Book',
      `> The tokens, components and patterns of @sarvika/drawingbook ${LIBRARY.version}, with their code and the guidance from the design docs.`,
      'Every page of this site is also served as Markdown at its address with `.md` added. Each page starts with its components, when to use them, code examples and do\'s and don\'ts.',
      ...groups,
      demote(docMarkdown({ file: 'README.md', sections: ['Principles'] }), 0),
    ].join('\n\n'),
  )
}

/** The llms.txt of the site (llmstxt.org): what it is and a link to every page in Markdown. */
function llmsTxt(): string {
  return [
    '# Drawing Book',
    `> Drawing Book is @sarvika/drawingbook ${LIBRARY.version}, a React design system for work apps: design tokens, components and patterns. Each page below is the Markdown version of a page of the documentation site, with its guidance, example code, props and tokens.`,
    `Install with \`npm install @sarvika/drawingbook\`. Start with [About](${markdownUrl(pagePath('getting-started', 'about'))}) for the principles and setup.`,
    ...GROUPS.map((g) => [`## ${g.label}`, g.pages.map((p) => `- [${p.name}](${markdownUrl(pagePath(g.id, p.slug))}): ${p.description}`).join('\n')].join('\n\n')),
  ].join('\n\n') + '\n'
}

/** Every Markdown file of the site by its path from the site's root (without the base path): /index.md, /llms.txt and a file per page. */
export function markdownFiles(): Map<string, string> {
  const files = new Map<string, string>([['/index.md', homeMarkdown()], ['/llms.txt', llmsTxt()]])
  for (const group of GROUPS) {
    for (const page of group.pages) {
      const path = pagePath(group.id, page.slug)
      files.set(`${path}.md`, finish([header(group, page, page.name, path), page.kind === 'article' ? articleContent(page) : componentContent(page)].join('\n\n')))
    }
  }
  return files
}

/** The address of every page of the site (without the base path), for the HTML copies of the build. */
export function pagePaths(): string[] {
  return GROUPS.flatMap((g) => g.pages.map((p) => pagePath(g.id, p.slug)))
}
