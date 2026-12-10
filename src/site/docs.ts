// The design docs of @sarvika/drawingbook (its docs/*.md), so the site shows the same guidance the package holds.
import { LIBRARY } from './meta'

/** The docs by their file name, such as "buttons.md" or "keyboard.md". */
export const DOCS: Readonly<Record<string, string>> = LIBRARY.docs

/** A part of a doc: the whole doc, its introduction, or some of its ## sections. */
export interface DocRef {
  /** The file name, such as "buttons.md". */
  file: string
  /** The ## headings to show, as written; the introduction when 'intro' is listed. All sections without it. */
  sections?: readonly string[]
}

/** The ## sections of a doc, by heading, and the text before the first one. */
export function splitDoc(text: string): { title: string; intro: string; sections: Map<string, string> } {
  const lines = text.replace(/\r\n/g, '\n').split('\n')
  let title = ''
  const intro: string[] = []
  const sections = new Map<string, string[]>()
  let current: string[] = intro
  let fenced = false
  for (const line of lines) {
    if (line.startsWith('```')) fenced = !fenced
    if (!fenced && /^#\s/.test(line)) {
      title = line.replace(/^#\s+/, '').trim()
      continue
    }
    if (!fenced && /^##\s/.test(line)) {
      current = []
      sections.set(line.replace(/^##\s+/, '').trim(), current)
      continue
    }
    current.push(line)
  }
  return {
    title,
    intro: intro.join('\n').trim(),
    sections: new Map([...sections].map(([k, v]) => [k, v.join('\n').trim()])),
  }
}

/** The headings a ref asks for that its doc does not have; the site's test checks there are none. */
export function missingSections(ref: DocRef): string[] {
  const text = DOCS[ref.file]
  if (text === undefined) return [`(no file ${ref.file})`]
  const { sections } = splitDoc(text)
  return (ref.sections ?? []).filter((s) => s !== 'intro' && !sections.has(s))
}

/** The ### headings of the guidance every page shows in fixed places: when to use, do and don't. */
export const GUIDE_HEADINGS = ['When to use', 'Do', "Don't"] as const
type GuideHeading = (typeof GUIDE_HEADINGS)[number]

/** The ### subsections of a section's text, by heading. */
function subsections(text: string): Map<string, string> {
  const out = new Map<string, string[]>()
  let current: string[] | null = null
  let fenced = false
  for (const line of text.split('\n')) {
    if (line.startsWith('```')) fenced = !fenced
    if (!fenced && /^#{2,3}\s/.test(line)) {
      current = /^###\s/.test(line) ? [] : null
      if (current) out.set(line.replace(/^###\s+/, '').trim(), current)
      continue
    }
    current?.push(line)
  }
  return new Map([...out].map(([k, v]) => [k, v.join('\n').trim()]))
}

/** A section's text without its guidance subsections, which the page shows in their own places. */
export function withoutGuide(text: string): string {
  const out: string[] = []
  let skipping = false
  let fenced = false
  for (const line of text.split('\n')) {
    if (line.startsWith('```')) fenced = !fenced
    if (!fenced && /^#{2,3}\s/.test(line)) skipping = GUIDE_HEADINGS.includes(line.replace(/^###\s+/, '').trim() as GuideHeading) && /^###\s/.test(line)
    if (!skipping) out.push(line)
  }
  return out.join('\n').trim()
}

/** The guidance of a page: the When to use, Do and Don't subsections of the ## section its ref names. */
export function guideParts(ref: DocRef): Record<GuideHeading, string> {
  const text = DOCS[ref.file]
  const name = ref.sections?.[0]
  const parts = text !== undefined && name ? subsections(splitDoc(withDocAnchors(text, ref.file)).sections.get(name) ?? '') : new Map<string, string>()
  return { 'When to use': parts.get('When to use') ?? '', Do: parts.get('Do') ?? '', "Don't": parts.get("Don't") ?? '' }
}

/**
 * The Do and Don't items of a page's guidance, in that order, one per list item. A Don't item loses its leading
 * "Don't", since its label says it.
 */
export function practices(ref: DocRef): { kind: 'do' | 'dont'; text: string }[] {
  const items = (text: string) =>
    text
      .split(/\n(?=- )/)
      .map((item) => item.replace(/^- /, '').replace(/\s*\n\s*/g, ' ').trim())
      .filter(Boolean)
  const parts = guideParts(ref)
  const dont = (t: string) => {
    const rest = t.replace(/^Don['’]t\s+/, '')
    return rest === t ? t : rest.charAt(0).toUpperCase() + rest.slice(1)
  }
  return [...items(parts.Do).map((text) => ({ kind: 'do' as const, text })), ...items(parts["Don't"]).map((text) => ({ kind: 'dont' as const, text: dont(text) }))]
}

/** The guidance headings a ref's section lacks; the site's test checks there are none. */
export const missingGuide = (ref: DocRef): string[] => {
  const parts = guideParts(ref)
  return GUIDE_HEADINGS.filter((h) => !parts[h])
}

/** Links to a heading of the same doc name the doc, so the site can open the page that shows that section. */
function withDocAnchors(text: string, file: string): string {
  let fenced = false
  return text
    .split('\n')
    .map((line) => {
      if (line.startsWith('```')) fenced = !fenced
      return fenced ? line : line.replace(/\]\(#([\w-]+)\)/g, `](${file}#$1)`)
    })
    .join('\n')
}

/** The Markdown of a ref: each asked section under its own ## heading, in the order asked, without its guidance. */
export function docMarkdown(ref: DocRef): string {
  const raw = DOCS[ref.file]
  const text = raw === undefined ? undefined : withDocAnchors(raw, ref.file)
  if (text === undefined) return ''
  const { intro, sections } = splitDoc(text)
  const wanted = ref.sections ?? ['intro', ...sections.keys()]
  return wanted
    .map((s) => (s === 'intro' ? intro : sections.has(s) ? withoutGuide(`## ${s}\n\n${sections.get(s) ?? ''}`) : ''))
    .filter(Boolean)
    .join('\n\n')
}
