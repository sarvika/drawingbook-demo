import { GROUPS, pagePath, sectionOf } from './registry'

/** Every page, for the search. */
const ALL = GROUPS.flatMap((g) => g.pages.map((p) => ({ group: g, section: sectionOf(g, p.slug), page: p, to: pagePath(g.id, p.slug) })))

/** Pages whose name matches first, then those under a matching heading, then those whose description matches. */
export function searchPages(q: string) {
  const s = q.trim().toLowerCase()
  if (!s) return []
  const byName = ALL.filter((x) => x.page.name.toLowerCase().includes(s))
  const bySection = ALL.filter((x) => !byName.includes(x) && x.section?.label.toLowerCase().includes(s))
  const byText = ALL.filter((x) => !byName.includes(x) && !bySection.includes(x) && x.page.description.toLowerCase().includes(s))
  return [...byName, ...bySection, ...byText].slice(0, 8)
}
