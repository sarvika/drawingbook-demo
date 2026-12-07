import { GROUPS, pagePath } from './registry'

/** Every page, for the search. */
const ALL = GROUPS.flatMap((g) => g.pages.map((p) => ({ group: g, page: p, to: pagePath(g.id, p.slug) })))

/** Pages whose name matches first, then those whose description does. */
export function searchPages(q: string) {
  const s = q.trim().toLowerCase()
  if (!s) return []
  const byName = ALL.filter((x) => x.page.name.toLowerCase().includes(s))
  const byText = ALL.filter((x) => !byName.includes(x) && x.page.description.toLowerCase().includes(s))
  return [...byName, ...byText].slice(0, 8)
}
