// The design docs of drawingbook-react (its docs/*.md), so the site shows the same guidance the package holds.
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

/** The Markdown of a ref: each asked section under its own ## heading, in the order asked. */
export function docMarkdown(ref: DocRef): string {
  const text = DOCS[ref.file]
  if (text === undefined) return ''
  const { intro, sections } = splitDoc(text)
  const wanted = ref.sections ?? ['intro', ...sections.keys()]
  return wanted
    .map((s) => (s === 'intro' ? intro : sections.has(s) ? `## ${s}\n\n${sections.get(s) ?? ''}` : ''))
    .filter(Boolean)
    .join('\n\n')
}
