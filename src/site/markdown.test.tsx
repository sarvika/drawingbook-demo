import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Markdown } from './markdown'
import { slugify } from './text'
import { docMarkdown, splitDoc } from './docs'

describe('CodeBlock', () => {
  it('highlights React code by its fence language and keeps the text as written', () => {
    const source = ['```tsx', "import { Button } from '@sarvika/drawingbook'", '<Button variant="primary">Save</Button>', '```'].join('\n')
    const { container } = render(<Markdown source={source} />)

    const block = container.querySelector('pre')!
    expect(block).toHaveAttribute('data-language', 'tsx')
    expect(block.textContent).toBe("import { Button } from '@sarvika/drawingbook'\n" + '<Button variant="primary">Save</Button>')
    expect(block.querySelector('.token.keyword')).toHaveTextContent('import')
    expect(block.querySelector('.token.string')).toHaveTextContent("'@sarvika/drawingbook'")
    expect(block.querySelector('.token.attr-name')).toHaveTextContent('variant')
  })

  it('numbers the lines of a fence and names its language in the bar', () => {
    const { container } = render(<Markdown source={['```sh', 'npm install', 'npm run build', '```'].join('\n')} />)

    expect(screen.getByText('Shell').closest('figcaption')).not.toBeNull()
    expect(container.querySelector('code')?.children[0]?.className).toContain('counter-increment:line')
    expect(screen.getByRole('button', { name: 'Copy code' })).toBeInTheDocument()
  })

  it('shows a fence without a language as plain text, without a copy button', () => {
    const { container } = render(<Markdown source={['```', '┌ Page header ┐', '```'].join('\n')} />)

    expect(container.querySelector('pre')).not.toHaveAttribute('data-language')
    expect(container.querySelector('.token')).toBeNull()
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('puts the title of a fence in the bar over the code', () => {
    render(<Markdown source={['```tsx title="OrdersPage.tsx"', 'const a = 1', '```'].join('\n')} />)

    expect(screen.getByText('OrdersPage.tsx').tagName).toBe('SPAN')
    expect(screen.getByText('OrdersPage.tsx').closest('figcaption')).not.toBeNull()
    expect(document.querySelector('pre')).toHaveAttribute('data-language', 'tsx')
  })

  it('makes the title of a fence a link when it has an href', () => {
    render(<Markdown source={['```css title=tokens.css href="https://example.com/tokens.css"', 'a { color: red }', '```'].join('\n')} />)

    expect(screen.getByRole('link', { name: /tokens\.css/ })).toHaveAttribute('href', 'https://example.com/tokens.css')
  })
})

describe('Markdown', () => {
  it('renders headings with ids, paragraphs, inline marks, nested lists, tables and code', () => {
    const { container } = render(
      <Markdown
        source={[
          '## Look: raised',
          '',
          'A **bold** word, `code` and *slanted* text with a [link](https://example.com).',
          '',
          '- One',
          '  - Under one',
          '- Two',
          '',
          '| Variant | Use |',
          '|---|---|',
          '| `primary` | The main action |',
          '',
          '```',
          'const a = 1',
          '```',
        ].join('\n')}
      />,
    )

    expect(screen.getByRole('heading', { level: 2, name: 'Look: raised' })).toHaveAttribute('id', 'look-raised')
    expect(screen.getByText('bold').tagName).toBe('STRONG')
    expect(screen.getByText('slanted').tagName).toBe('EM')
    expect(screen.getByRole('link', { name: 'link' })).toHaveAttribute('href', 'https://example.com')
    const lists = screen.getAllByRole('list')
    expect(within(lists[0] as HTMLElement).getByText('Under one')).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: 'Variant' })).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: 'primary' }).querySelector('code')).not.toBeNull()
    expect(container.querySelector('pre')).toHaveTextContent('const a = 1')
  })

  it('makes heading ids from the text alone', () => {
    expect(slugify('Showing a tag (`Tag`)')).toBe('showing-a-tag-tag')
  })
})

describe('docs', () => {
  const text = '# Title\n\nIntro line.\n\n## One\n\nFirst.\n\n```\n## not a heading\n```\n\n## Two\n\nSecond.'

  it('splits a doc into its introduction and ## sections, ignoring headings in code', () => {
    const doc = splitDoc(text)

    expect(doc.title).toBe('Title')
    expect(doc.intro).toBe('Intro line.')
    expect([...doc.sections.keys()]).toEqual(['One', 'Two'])
    expect(doc.sections.get('One')).toContain('## not a heading')
  })

  it('gives the asked sections of a real doc in the asked order', () => {
    const md = docMarkdown({ file: 'buttons.md', sections: ['Rules', 'Parts'] })

    expect(md.indexOf('## Rules')).toBeLessThan(md.indexOf('## Parts'))
    expect(md).not.toContain('## Sources')
  })
})
