// Every page of the site as Markdown, for language models and other readers of plain text: /components/select is also
// served as /components/select.md, the home page as /index.md, and /llms.txt lists them all. The Vite config serves
// these files in development and writes them into the build. This module imports no React, so it can be loaded on its
// own at build time.
import { docMarkdown, type DocRef } from './docs'
import { importLines, markdownUrl, resolveDocLink } from './helpers'
import { LIBRARY } from './meta'
import { GROUPS, TABS, componentBySlug, componentPath, pagePath, sectionOf, type ArticlePage, type ComponentPage, type ExampleRef, type Group, type Page, type TabId } from './registry'
import { componentProps, componentSource, exampleCode, styleSource } from './source'
import { DARK, TOKENS, themeValues } from './themeTokens'
import { tokensUsed, type TokenUse } from '../tokens'
import { ADDING, ADDING_NOTE, COLOR_INTRO, CORNERS_NOTE, ELEVATION_NOTE, MOTION, MOTION_NOTE, SOURCES, TYPE_SCALE_NOTE, groupTitle } from './articleText'

const EXAMPLE_SOURCES = import.meta.glob('../examples/*.tsx', { eager: true, query: '?raw', import: 'default' }) as Record<string, string>

/** The site's base path without its trailing slash: empty at the root of a domain. */
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '')

export { markdownUrl }

/** The Markdown tabs of a component page besides Usage, which is the page's own address. */
const TAB_FILES: readonly TabId[] = ['style', 'code', 'accessibility']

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
      return 'to' in target ? `](${markdownUrl(target.to)})` : whole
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
  if (ex.note) parts.push(ex.note)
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
  if (!info) return [...parts, `The props could not be read; see \`${file}\`.`].join('\n\n')
  if (info.props.length === 0 && info.extends.length === 0) return [...parts, 'No props.'].join('\n\n')
  if (info.props.length > 0) {
    parts.push(table(['Prop', 'Type', 'Required', 'Default', 'Description'], info.props.map((p) => [ic(p.name), ic(p.type), p.optional ? 'No' : 'Yes', p.default ? ic(p.default) : '', p.description ?? ''])))
  }
  if (info.extends.length > 0) parts.push(`Also takes the props of ${info.extends.map((e) => `\`${e}\``).join(', ')}.`)
  return parts.join('\n\n')
}

const KIND_LABEL: Record<TokenUse['kind'], string> = { color: 'Color', text: 'Type size', radius: 'Corner', shadow: 'Shadow' }

function tokensBlock(page: ComponentPage): string {
  const names = page.api.flatMap((a) => a.names).map((n) => `\`${n}\``).join(', ')
  const intro = `The design tokens behind the classes in the source of ${names}, read from the component files. Values are those of tokens.css in each theme.`
  if (page.api.length === 0) return `${intro}\n\nThis component comes from a library and is styled through options; see Usage.`
  const source = page.api.flatMap((a) => a.names.map((n) => styleSource(componentSource(a.file) ?? '', n))).join('\n')
  const used = tokensUsed(source, TOKENS)
  if (used.length === 0) return `${intro}\n\nThe classes of this component use no tokens directly.`
  return `${intro}\n\n${table(
    ['Token', 'Kind', 'Classes', 'Light', 'Dark'],
    used.map((u) => {
      const v = themeValues(u.token)
      return [`\`${u.token.name}\``, KIND_LABEL[u.kind], u.classes.map((c) => `\`${c}\``).join(' '), `\`${v.light}\``, DARK.has(u.token.name) ? `\`${v.dark}\`` : 'Same']
    }),
  )}`
}

/** One tab of a component page, under a ## heading. */
function componentTab(page: ComponentPage, tab: TabId): string {
  const label = TABS.find((t) => t.id === tab)?.label ?? tab
  const parts = [`## ${label}`]
  if (tab === 'usage') {
    parts.push(docs(page.usage, 1))
    const rest = page.examples.slice(1)
    if (rest.length > 0) parts.push('### Examples', 'The code of every example is under Code.', rest.map((ex) => `- **${ex.title}**${ex.note ? `: ${ex.note}` : ''}`).join('\n'))
    const related = (page.related ?? []).map(componentBySlug).filter((p): p is ComponentPage => !!p)
    if (related.length > 0) parts.push('### Related', related.map((p) => `- [${p.name}](${markdownUrl(componentPath(p.slug))}): ${p.description}`).join('\n'))
  }
  if (tab === 'style') parts.push('### Tokens', tokensBlock(page), docs(page.style, 1))
  if (tab === 'code') {
    if (page.api.length > 0) parts.push('### Import', 'From the package, after `npm install drawingbook-react`. Import the styles once, too: see About.', code(importLines(page.api)))
    parts.push('### Examples', page.examples.map((ex) => exampleBlock(ex, 4)).join('\n\n'))
    if (page.api.length > 0) parts.push('### Props', 'Read from the declarations in the component files.', page.api.flatMap((a) => a.names.map((n) => propsBlock(a.file, n))).join('\n\n'))
  }
  if (tab === 'accessibility') {
    parts.push(page.accessibility?.length ? docs(page.accessibility, 1) : `The design docs have no notes for this component yet. It follows the rules every component follows: see [Keyboard](${markdownUrl(pagePath('patterns', 'keyboard'))}).`)
  }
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
          return [`## ${groupTitle(g.note, i)}`, g.note, table(['Token', 'Class', 'Light', 'Dark'], rows)].filter(Boolean).join('\n\n')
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
    case 'motion':
      return ['## Animation classes', MOTION_NOTE, table(['Class', 'Use'], MOTION.map((m) => [`\`.${m.cls}\``, m.use]))].join('\n\n')
    case 'this-site':
      return ['## Where the content comes from', SOURCES, '## Adding a component', ADDING_NOTE, code(ADDING)].join('\n\n')
    default:
      return ''
  }
}

function articleContent(page: ArticlePage): string {
  const parts = [docs(page.docs, 0), page.body ? articleBody(page.body) : '']
  if (page.examples?.length) parts.push('## Examples', page.examples.map((ex) => exampleBlock(ex, 3)).join('\n\n'))
  return parts.filter(Boolean).join('\n\n')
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
      `> The tokens, components and patterns of drawingbook-react ${LIBRARY.version}, with their code and the guidance from the design docs.`,
      'Every page of this site is also served as Markdown at its address with `.md` added. A component page in Markdown holds all four of its tabs: Usage, Style, Code and Accessibility.',
      ...groups,
      demote(docMarkdown({ file: 'README.md', sections: ['Principles'] }), 0),
    ].join('\n\n'),
  )
}

/** The llms.txt of the site (llmstxt.org): what it is and a link to every page in Markdown. */
function llmsTxt(): string {
  return [
    '# Drawing Book',
    `> Drawing Book is drawingbook-react ${LIBRARY.version}, a React design system for work apps: design tokens, components and patterns. Each page below is the Markdown version of a page of the documentation site, with its guidance, example code, props and tokens.`,
    `Install with \`npm install drawingbook-react\`. Start with [About](${markdownUrl(pagePath('getting-started', 'about'))}) for the principles and setup.`,
    ...GROUPS.map((g) => [`## ${g.label}`, g.pages.map((p) => `- [${p.name}](${markdownUrl(pagePath(g.id, p.slug))}): ${p.description}`).join('\n')].join('\n\n')),
  ].join('\n\n') + '\n'
}

/**
 * Every Markdown file of the site by its path from the site's root (without the base path): /index.md, /llms.txt, a
 * file per page, and one per tab of a component page besides Usage. A component page's own file holds all its tabs.
 */
export function markdownFiles(): Map<string, string> {
  const files = new Map<string, string>([['/index.md', homeMarkdown()], ['/llms.txt', llmsTxt()]])
  for (const group of GROUPS) {
    for (const page of group.pages) {
      const path = pagePath(group.id, page.slug)
      if (page.kind === 'article') {
        files.set(`${path}.md`, finish([header(group, page, page.name, path), articleContent(page)].join('\n\n')))
        continue
      }
      files.set(`${path}.md`, finish([header(group, page, page.name, path), ...TABS.map((t) => componentTab(page, t.id))].join('\n\n')))
      for (const tab of TAB_FILES) {
        const tabPath = pagePath(group.id, page.slug, tab)
        const label = TABS.find((t) => t.id === tab)?.label ?? tab
        files.set(`${tabPath}.md`, finish([header(group, page, `${page.name}: ${label}`, tabPath), componentTab(page, tab)].join('\n\n')))
      }
    }
  }
  return files
}

/** The address of every page of the site (without the base path), for the HTML copies of the build. */
export function pagePaths(): string[] {
  return GROUPS.flatMap((g) => g.pages.flatMap((p) => [pagePath(g.id, p.slug), ...(p.kind === 'component' ? TAB_FILES.map((t) => pagePath(g.id, p.slug, t)) : [])]))
}
