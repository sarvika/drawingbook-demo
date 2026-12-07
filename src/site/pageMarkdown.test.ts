import { describe, expect, it } from 'vitest'
import { markdownFiles, pagePaths } from './pageMarkdown'
import { GROUPS, pagePath } from './registry'

const files = markdownFiles()

describe('the Markdown version of the site', () => {
  it('has a file for the home page, llms.txt, every page and every tab of a component page', () => {
    expect(files.has('/index.md')).toBe(true)
    expect(files.has('/llms.txt')).toBe(true)
    for (const path of pagePaths()) expect(files.has(`${path}.md`), path).toBe(true)
    expect(pagePaths()).toContain('/components/select/code')
  })

  it('puts every tab of a component page in its file', () => {
    const select = files.get('/components/select.md') ?? ''

    expect(select.startsWith('# Select\n')).toBe(true)
    for (const heading of ['## Usage', '## Style', '## Code', '## Accessibility', '### Props', '### `Select`']) expect(select).toContain(`\n${heading}\n`)
    expect(select).toContain("from 'drawingbook-react'")
  })

  it('lists the props of a component whose props are a union', () => {
    expect(files.get('/components/chip/code.md')).toMatch(/\| `onRemove` \| `\(\) => void` \| No \|/)
  })

  it('fences inline code that holds a backtick with two', () => {
    expect(files.get('/components/data-table/code.md')).toContain("`` (n) => `${n} ${n === 1 ? 'row' : 'rows'}` ``")
  })

  it('links only to Markdown files the site has', () => {
    const broken = [...files].flatMap(([path, text]) =>
      [...text.matchAll(/\]\((\/[^)\s#]*)/g)].map((m) => m[1] ?? '').filter((href) => !files.has(href)).map((href) => `${path} → ${href}`),
    )

    expect(broken).toEqual([])
  })

  it('lists every page in llms.txt', () => {
    const llms = files.get('/llms.txt') ?? ''
    for (const g of GROUPS) for (const p of g.pages) expect(llms).toContain(`(${pagePath(g.id, p.slug)}.md)`)
  })

  it('writes no missing values', () => {
    const bad = [...files].filter(([, text]) => /\[object Object\]|\| undefined \||^#+ undefined/m.test(text)).map(([path]) => path)

    expect(bad).toEqual([])
  })
})
