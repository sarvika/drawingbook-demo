import type { LinkResolver } from './markdown'
import { pageForDoc, type ApiRef } from './registry'

/** Links between docs lead to the site page that shows the other doc; other links open outside. */
export const resolveDocLink: LinkResolver = (href) => {
  const md = /^(?:\.\.?\/)*(?:docs\/)?([\w-]+\.md)(#.*)?$/.exec(href)
  if (md) {
    const to = pageForDoc(md[1] ?? '')
    if (to) return { to }
  }
  return { href }
}

/** The package entry a file's exports come from: the rich text editor has its own. */
const entry = (file: string) => (file === 'components/RichText.tsx' ? 'drawingbook-react/rich-text' : 'drawingbook-react')

/** The import lines of a page's components, one per package entry. */
export function importLines(api: readonly ApiRef[]): string {
  const byEntry = new Map<string, string[]>()
  for (const a of api) byEntry.set(entry(a.file), [...(byEntry.get(entry(a.file)) ?? []), ...a.names])
  return [...byEntry].map(([from, names]) => `import { ${[...new Set(names)].join(', ')} } from '${from}'`).join('\n')
}
