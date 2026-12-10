import type { LinkResolver } from './markdown'
import { pageForDoc, type ApiRef } from './registry'

/** Links between docs lead to the site page that shows the other doc; other links open outside. */
export const resolveDocLink: LinkResolver = (href) => {
  const md = /^(?:\.\.?\/)*(?:docs\/)?([\w-]+\.md)(#.*)?$/.exec(href)
  if (md) {
    const anchor = md[2]?.slice(1)
    const to = pageForDoc(md[1] ?? '', anchor)
    if (to) return { to: anchor ? `${to}#${anchor}` : to }
  }
  return { href }
}

/** The package entry a file's exports come from: the rich text editor and the AG-UI adapter have their own. */
const entry = (file: string) => (file === 'components/RichText.tsx' ? '@sarvika/drawingbook/rich-text' : file.startsWith('ag-ui/') ? '@sarvika/drawingbook/ag-ui' : '@sarvika/drawingbook')

/** The import lines of a page's components, one per package entry. */
export function importLines(api: readonly ApiRef[]): string {
  const byEntry = new Map<string, string[]>()
  for (const a of api) byEntry.set(entry(a.file), [...(byEntry.get(entry(a.file)) ?? []), ...a.names])
  return [...byEntry].map(([from, names]) => `import { ${[...new Set(names)].join(', ')} } from '${from}'`).join('\n')
}

/** The address of the Markdown version of a page, with the site's base path: /components/select.md, or /index.md for home. */
export const markdownUrl = (path: string): string => `${import.meta.env.BASE_URL.replace(/\/$/, '')}${path === '/' ? '/index' : path}.md`
