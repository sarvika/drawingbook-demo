import { describe, expect, it } from 'vitest'
import { parseTokens } from './tokens'
import { LIBRARY } from './site/meta'

describe('parseTokens', () => {
  it('groups colors under the comment above them and sorts the other tokens by kind', () => {
    const set = parseTokens(`
@theme {
  --font-sans: "Geist", sans-serif;
  --text-sm: 13px;
  --text-sm--line-height: 20px;
  /* Canvas: the page */
  --color-canvas: #F1F1F2;
  --color-surface: #FFFFFF;
  /*
   * Status
   */
  --color-ok: #11743A;
  --radius-chip: 4px;
  --shadow-card: 0 1px 3px rgba(0, 0, 0, .1);
}
:root[data-theme="dark"] {
  --color-canvas: #131316;
}
`)
    expect(set.colors).toEqual([
      { note: 'Canvas: the page', tokens: [{ name: '--color-canvas', value: '#F1F1F2' }, { name: '--color-surface', value: '#FFFFFF' }] },
      { note: 'Status', tokens: [{ name: '--color-ok', value: '#11743A' }] },
    ])
    expect(set.text).toEqual([{ name: '--text-sm', value: '13px' }])
    expect(set.font).toEqual([{ name: '--font-sans', value: '"Geist", sans-serif' }])
    expect(set.radius).toEqual([{ name: '--radius-chip', value: '4px' }])
    expect(set.shadow).toEqual([{ name: '--shadow-card', value: '0 1px 3px rgba(0, 0, 0, .1)' }])
  })

  it('reads the tokens of both theme blocks of the library and none of the dark overrides', () => {
    const set = parseTokens(LIBRARY.sources['styles/tokens.css'] ?? '')
    const colors = set.colors.flatMap((g) => g.tokens.map((t) => t.name))
    expect(colors).toContain('--color-canvas')
    expect(colors).toContain('--color-chart-1')
    expect(new Set(colors).size).toBe(colors.length)
    expect(set.text.map((t) => t.name)).toContain('--text-display')
    expect(set.radius.map((t) => t.name)).toEqual(['--radius-chip', '--radius-control', '--radius-item', '--radius-float', '--radius-pill'])
  })
})
