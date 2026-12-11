import { Fragment, type ReactNode } from 'react'
import { slugify } from './text'
import { Card, CodeBlock, SectionHeading, Table as LibraryTable, Td, TextAnchor, TextLink, Tr, cx } from '@sarvika/drawingbook'
import { ColorText } from './ColorCode'

/**
 * A small Markdown renderer for the design docs: headings, paragraphs, lists (nested by indent), tables, fenced
 * code, quotes and rules; inline code, bold, italic and links. It builds React elements, so no HTML is injected.
 */

/** Where a link inside a doc leads: another doc becomes the page of the site that shows it, when there is one. */
export type LinkResolver = (href: string) => { to: string } | { href: string }

const INLINE = /(`[^`]+`)|(\*\*[^*]+\*\*)|(\[[^\]]+\]\([^)]+\))|(\*[^*\s][^*]*\*|_[^_\s][^_]*_)/g

function inline(text: string, resolve?: LinkResolver): ReactNode[] {
  const out: ReactNode[] = []
  let last = 0
  for (const m of text.matchAll(INLINE)) {
    const at = m.index ?? 0
    if (at > last) out.push(text.slice(last, at))
    const [whole] = m
    const key = out.length
    if (m[1]) {
      // A color in inline code keeps the code's look, with a square of the color sized to the text (as in code blocks)
      out.push(<code key={key} className="rounded-chip bg-tonal px-1 py-0.5 font-mono text-sm text-ink"><ColorText text={whole.slice(1, -1)} /></code>)
    } else if (m[2]) {
      out.push(<strong key={key} className="font-semibold text-ink">{inline(whole.slice(2, -2), resolve)}</strong>)
    } else if (m[3]) {
      const label = whole.slice(1, whole.indexOf(']('))
      const href = whole.slice(whole.indexOf('](') + 2, -1)
      const target = resolve ? resolve(href) : { href }
      out.push('to' in target
        ? <TextLink key={key} to={target.to}>{inline(label, resolve)}</TextLink>
        : <TextAnchor key={key} href={target.href} target="_blank" rel="noreferrer">{inline(label, resolve)}</TextAnchor>)
    } else {
      out.push(<em key={key}>{inline(whole.slice(1, -1), resolve)}</em>)
    }
    last = at + whole.length
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}

interface ListItem {
  text: string
  children: ListItem[]
}

const LIST_ITEM = /^(\s*)([-*]|\d+\.)\s+(.*)$/

/** Lines of a list, nested by their indent. */
function parseList(lines: string[]): { ordered: boolean; items: ListItem[] } {
  const ordered = /^\s*\d+\./.test(lines[0] ?? '')
  const root: ListItem[] = []
  const stack: { indent: number; items: ListItem[] }[] = [{ indent: -1, items: root }]
  for (const line of lines) {
    const m = LIST_ITEM.exec(line)
    if (!m) {
      // A continuation line belongs to the item above it
      const items = stack[stack.length - 1]?.items
      const prev = items?.[items.length - 1]
      if (prev) prev.text += ` ${line.trim()}`
      continue
    }
    const indent = (m[1] ?? '').length
    while (stack.length > 1 && indent <= (stack[stack.length - 1]?.indent ?? -1)) stack.pop()
    const parent = stack[stack.length - 1]
    if (!parent) continue
    const item: ListItem = { text: m[3] ?? '', children: [] }
    parent.items.push(item)
    stack.push({ indent, items: item.children })
  }
  return { ordered, items: root }
}

function List({ ordered, items, resolve }: { ordered: boolean; items: ListItem[]; resolve?: LinkResolver }) {
  const Tag = ordered ? 'ol' : 'ul'
  return (
    <Tag className={cx('flex flex-col gap-1.5 pl-5', ordered ? 'list-decimal' : 'list-disc')}>
      {items.map((item, i) => (
        <li key={i} className="pl-1">
          {inline(item.text, resolve)}
          {item.children.length > 0 && <div className="mt-1.5"><List ordered={false} items={item.children} resolve={resolve} /></div>}
        </li>
      ))}
    </Tag>
  )
}

const cells = (row: string): string[] =>
  row
    .trim()
    .replace(/^\||\|$/g, '')
    .split(/(?<!\\)\|/)
    .map((c) => c.trim().replace(/\\\|/g, '|'))

function Table({ lines, resolve }: { lines: string[]; resolve?: LinkResolver }) {
  const [head, , ...body] = lines
  return (
    <Card flush className="w-full">
      <LibraryTable highlight={false} minWidth={0} columns={cells(head ?? '').map((c) => ({ label: inline(c, resolve) }))}>
        {body.map((row, r) => (
          <Tr key={r}>
            {cells(row).map((c, i) => <Td key={i} className="h-auto py-2.5 align-top text-sm text-ink-2">{inline(c, resolve)}</Td>)}
          </Tr>
        ))}
      </LibraryTable>
    </Card>
  )
}

/** One heading level lower than written, so a doc's ## sits under the page's own title. */
const HEADING: Record<number, { tag: 'h2' | 'h3' | 'h4'; className: string }> = {
  2: { tag: 'h2', className: 'mt-6 scroll-mt-24 text-xl font-semibold text-ink first:mt-0' },
  3: { tag: 'h3', className: 'mt-4 scroll-mt-24 text-lg font-semibold text-ink first:mt-0' },
  4: { tag: 'h4', className: 'mt-3 text-base font-semibold text-ink' },
}

/** One line of Markdown, without a paragraph around it. */
export function InlineMarkdown({ text, resolve }: { text: string; resolve?: LinkResolver }) {
  return <>{inline(text, resolve)}</>
}

export function Markdown({ source, resolve, className }: { source: string; resolve?: LinkResolver; className?: string }) {
  const lines = source.replace(/\r\n/g, '\n').split('\n')
  const blocks: ReactNode[] = []
  let i = 0
  const key = () => blocks.length
  while (i < lines.length) {
    const line = lines[i] ?? ''
    if (!line.trim()) {
      i++
      continue
    }
    const heading = /^(#{1,4})\s+(.*)$/.exec(line)
    if (heading) {
      const level = Math.max(2, (heading[1] ?? '').length)
      const text = heading[2] ?? ''
      const h = HEADING[level] ?? HEADING[4]
      if (h) {
        const Tag = h.tag
        // A section heading of the page is the library's; the smaller ones are the doc's own
        blocks.push(level === 2
          ? <div key={key()} className="mt-6 first:mt-0"><SectionHeading id={slugify(text)} title={inline(text, resolve)} /></div>
          : <Tag key={key()} id={slugify(text)} className={h.className}>{inline(text, resolve)}</Tag>)
      }
      i++
      continue
    }
    const fence = /^(\s*)```(.*)$/.exec(line)
    if (fence) {
      // A fence may be indented under a list item; its lines lose that indent
      const indent = (fence[1] ?? '').length
      // The info string: a language, then optionally title="File.tsx" for the bar over the code and href=… for its link
      const info = (fence[2] ?? '').trim()
      const language = /^[\w-]+(?=\s|$)/.exec(info)?.[0]
      const title = /title=(?:"([^"]*)"|(\S+))/.exec(info)
      const href = /href=(?:"([^"]*)"|(\S+))/.exec(info)
      const body: string[] = []
      i++
      while (i < lines.length && !/^\s*```/.test(lines[i] ?? '')) {
        const row = lines[i++] ?? ''
        body.push(row.slice(Math.min(indent, row.length - row.trimStart().length)))
      }
      i++
      blocks.push(
        language ? (
          <SiteCode key={key()} language={language} fileName={title?.[1] ?? title?.[2]} fileHref={href?.[1] ?? href?.[2]}>{body.join('\n')}</SiteCode>
        ) : (
          // A fence without a language holds a layout sketch, not code: no bar, numbers or copy button
          <CodeBlock key={key()} tone="console" copy={false}>{body.join('\n')}</CodeBlock>
        ),
      )
      continue
    }
    if (/^\s*\|/.test(line)) {
      const rows: string[] = []
      while (i < lines.length && /^\s*\|/.test(lines[i] ?? '')) rows.push(lines[i++] ?? '')
      blocks.push(<Table key={key()} lines={rows} resolve={resolve} />)
      continue
    }
    if (LIST_ITEM.test(line)) {
      const rows: string[] = []
      while (i < lines.length && (LIST_ITEM.test(lines[i] ?? '') || (/^\s{2,}\S/.test(lines[i] ?? '') && !/^\s*```/.test(lines[i] ?? '')))) rows.push(lines[i++] ?? '')
      const list = parseList(rows)
      blocks.push(<List key={key()} ordered={list.ordered} items={list.items} resolve={resolve} />)
      continue
    }
    if (line.startsWith('>')) {
      const rows: string[] = []
      while (i < lines.length && (lines[i] ?? '').startsWith('>')) rows.push((lines[i++] ?? '').replace(/^>\s?/, ''))
      blocks.push(<blockquote key={key()} className="border-l-2 border-accent pl-4 text-muted">{inline(rows.join(' '), resolve)}</blockquote>)
      continue
    }
    if (/^(-{3,}|\*{3,})$/.test(line.trim())) {
      blocks.push(<hr key={key()} className="border-line" />)
      i++
      continue
    }
    const para: string[] = []
    while (i < lines.length && (lines[i] ?? '').trim() && !/^(#{1,4}\s|\s*```|\s*\||>)/.test(lines[i] ?? '') && !LIST_ITEM.test(lines[i] ?? '')) para.push((lines[i++] ?? '').trim())
    blocks.push(<p key={key()}>{inline(para.join(' '), resolve)}</p>)
  }
  // Every block takes the page's full width, so text, tables and code line up; the shell's width mode sets that width.
  return <div className={cx('flex flex-col gap-3 text-base text-ink-2', className)}>{blocks.map((b, n) => <Fragment key={n}>{b}</Fragment>)}</div>
}

/** Names of the fence languages, for the bar over the code when it has no title. */
const LANGUAGE_NAMES: Record<string, string> = { tsx: 'TSX', ts: 'TypeScript', jsx: 'JSX', js: 'JavaScript', html: 'HTML', css: 'CSS', json: 'JSON', sh: 'Shell', bash: 'Shell' }

/**
 * Code on the site outside the examples: doc fences, the import line, the setup steps. The same `CodeBlock` as the
 * examples' code, with the console tone, a bar with the file name or the language, line numbers and a copy button.
 */
export function SiteCode({ children, language, fileName, fileHref, label }: { children: string; language: string; fileName?: string; fileHref?: string; label?: string }) {
  return (
    <CodeBlock language={language} tone="console" lineNumbers fileName={fileName ?? LANGUAGE_NAMES[language.toLowerCase()] ?? language} fileHref={fileHref} label={label}>
      {children}
    </CodeBlock>
  )
}
