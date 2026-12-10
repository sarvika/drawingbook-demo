import { describe, expect, it } from 'vitest'
import { GROUPS } from './registry'
import { missingGuide, missingSections } from './docs'
import { example } from './examples'
import { componentSource, declarationText } from './source'

const pages = GROUPS.flatMap((g) => g.pages.map((p) => ({ group: g.id, page: p })))

describe('the site registry', () => {
  it('names only doc sections that exist', () => {
    const missing = pages.flatMap(({ page }) => {
      const refs = page.kind === 'component' ? [page.guide, ...(page.usage ?? []), ...(page.style ?? []), ...(page.accessibility ?? [])] : [...(page.guide ? [page.guide] : []), ...(page.docs ?? [])]
      return refs.flatMap((r) => missingSections(r).map((s) => `${page.slug}: ${r.file} › ${s}`))
    })

    expect(missing).toEqual([])
  })

  it('gives every page outside Getting started its When to use, Do and Don\'t from the docs', () => {
    const missing = pages
      .filter(({ group }) => group !== 'getting-started')
      .flatMap(({ page }) => (page.guide ? missingGuide(page.guide).map((h) => `${page.slug}: ${page.guide?.file} › ${page.guide?.sections?.[0]} › ${h}`) : [`${page.slug}: no guide`]))

    expect(missing).toEqual([])
  })

  it('gives every page outside Getting started code examples, and every pattern page its components', () => {
    const rest = pages.filter(({ group }) => group !== 'getting-started')
    expect(rest.filter(({ page }) => (page.kind === 'component' ? page.examples : (page.examples ?? [])).length === 0).map(({ page }) => page.slug)).toEqual([])
    expect(rest.filter(({ group, page }) => page.kind === 'article' && group !== 'foundations' && !page.components?.length).map(({ page }) => page.slug)).toEqual([])
  })

  const examples = pages.flatMap(({ page }) => [...(page.kind === 'component' ? page.examples : (page.examples ?? []))])

  it('names only examples that exist', () => {
    const refs = examples.flatMap((e) => [e.ref, ...(e.variants ?? []).map((v) => v.ref)])

    expect(refs.filter((r) => !example(r).Component)).toEqual([])
    expect(refs.filter((r) => !new RegExp(`^function ${r.split(':')[1]}\\b`, 'm').test(example(r).code))).toEqual([])
  })

  it('starts an example with variants at its first variant', () => {
    const wrong = examples.filter((e) => e.variants && e.variants[0]?.ref !== e.ref).map((e) => e.title)

    expect(wrong).toEqual([])
  })

  it('names only components that the files declare', () => {
    const missing = pages.flatMap(({ page }) =>
      page.kind === 'component' ? page.api.flatMap((a) => a.names.filter((n) => !declarationText(componentSource(a.file) ?? '', n)).map((n) => `${a.file} › ${n}`)) : [],
    )

    expect(missing).toEqual([])
  })

  it('gives every page a slug of its own within its group, and related links to pages that exist', () => {
    const slugs = new Set(pages.map((p) => p.page.slug))
    for (const g of GROUPS) expect(new Set(g.pages.map((p) => p.slug)).size).toBe(g.pages.length)
    const related = pages.flatMap(({ page }) => (page.kind === 'component' ? [...(page.related ?? [])] : [...(page.components ?? [])]))

    expect(related.filter((s) => !slugs.has(s))).toEqual([])
  })

  it('puts every page of a group with headings under exactly one heading', () => {
    for (const g of GROUPS.filter((x) => x.sections)) {
      const listed = (g.sections ?? []).flatMap((s) => s.slugs)
      expect([...listed].sort()).toEqual(g.pages.map((p) => p.slug).sort())
    }
  })
})
