import { LIBRARY } from './meta'
import { describe, expect, it } from 'vitest'
import { componentProps, componentSource, declarationText, exampleCode, parseMembers, styleSource } from './source'
import { parseTokens, tokensUsed } from '../tokens'

describe('declarationText', () => {
  it('returns a function from export to its closing brace, past braces in strings and JSX', () => {
    const text = "const a = 1\nexport function Demo() {\n  const s = '}'\n  return <div className={`x ${s}`}>{s}</div>\n}\nexport function Next() {}\n"

    expect(declarationText(text, 'Demo')).toBe("export function Demo() {\n  const s = '}'\n  return <div className={`x ${s}`}>{s}</div>\n}")
    expect(exampleCode(text, 'Next')).toBe('function Next() {}')
  })

  it('puts the helpers an example uses before it, with their comments, and leaves out sample data', () => {
    const text = [
      "const ROWS = ['a']",
      'const label = (s: string) => s.toUpperCase()',
      '/** Rows with labels. */',
      'function useRows() {',
      '  return ROWS.map(label)',
      '}',
      'const unused = () => 1',
      '',
      'export function Demo() {',
      '  return <p data-unused="no" unused="no" title={label}>{useRows()}</p>',
      '}',
      '',
    ].join('\n')

    expect(exampleCode(text, 'Demo')).toBe([
      'const label = (s: string) => s.toUpperCase()',
      '/** Rows with labels. */\nfunction useRows() {\n  return ROWS.map(label)\n}',
      'function Demo() {\n  return <p data-unused="no" unused="no" title={label}>{useRows()}</p>\n}',
    ].join('\n\n'))
  })

  it('returns an arrow const with its body', () => {
    expect(declarationText('export const Td = ({ a }: { a: string }) => (\n  <td>{a}</td>\n)\n', 'Td')).toBe('export const Td = ({ a }: { a: string }) => (\n  <td>{a}</td>\n)')
  })
})

describe('parseMembers', () => {
  it('reads names, optional marks, multi-line union types and their doc comments', () => {
    const props = parseMembers(`
  /** What it says. */
  label: string
  size?: 'sm' | 'md'
  onChange: (value: string) => void
  kind?:
    | 'a'
    | 'b'
  'aria-label'?: string; inline?: boolean
`)

    expect(props).toEqual([
      { name: 'label', optional: false, type: 'string', description: 'What it says.' },
      { name: 'size', optional: true, type: "'sm' | 'md'", description: undefined },
      { name: 'onChange', optional: false, type: '(value: string) => void', description: undefined },
      { name: 'kind', optional: true, type: "| 'a' | 'b'", description: undefined },
      { name: 'aria-label', optional: true, type: 'string', description: undefined },
      { name: 'inline', optional: true, type: 'boolean', description: undefined },
    ])
  })
})

describe('componentProps on the library source', () => {
  const ui = componentSource('components/ui.tsx') ?? ''

  it('follows the props interface and its local base, keeps defaults and names native attributes', () => {
    const info = componentProps(ui, 'Button')

    const byName = new Map(info?.props.map((p) => [p.name, p]))
    expect(byName.get('variant')).toMatchObject({ optional: true, default: "'secondary'" })
    expect(byName.get('loading')?.description).toContain('An action is running')
    expect(info?.extends).toContain('ButtonHTMLAttributes<HTMLButtonElement>')
  })

  it('reads the branches of a union, each prop required only when every branch requires it', () => {
    const text = `interface Base { size?: 'sm' | 'md' }
type ThingProps = Base & (
  | { /** Runs on remove. */ onRemove: () => void; onClick?: () => void }
  | { onRemove?: () => void; onClick: () => void }
)
export function Thing({ size = 'md', onRemove, onClick }: ThingProps) { return null }`

    const byName = new Map(componentProps(text, 'Thing')?.props.map((p) => [p.name, p]))
    expect([...byName.keys()]).toEqual(['size', 'onRemove', 'onClick'])
    expect(byName.get('onRemove')).toMatchObject({ optional: true, type: '() => void', description: 'Runs on remove.' })
    expect(byName.get('onClick')).toMatchObject({ optional: true, type: '() => void' })
  })

  it('reads an inline props type', () => {
    expect(componentProps(ui, 'Dot')?.props.map((p) => p.name)).toEqual(['color', 'size', 'shape'])
  })

  it('drops the props an Omit leaves out', () => {
    const names = componentProps(ui, 'IconButton')?.props.map((p) => p.name) ?? []

    expect(names).toContain('label')
    expect(names).not.toContain('aria-label')
  })
})

describe('tokensUsed', () => {
  it('lists the tokens behind the classes of a component and the class maps it uses', () => {
    const set = parseTokens(LIBRARY.sources['styles/tokens.css'] ?? '')
    const ui = componentSource('components/ui.tsx') ?? ''

    const used = tokensUsed(styleSource(ui, 'Button'), set).map((u) => u.token.name)

    expect(used).toContain('--color-primary')
    expect(used).toContain('--color-bad-soft')
    expect(used).toContain('--radius-item')
    expect(used).not.toContain('--color-chart-1')
  })
})
