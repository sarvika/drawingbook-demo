// Reads the design tokens out of the tokens style sheet, so the site lists every token the package defines and nothing else.

export interface Token {
  /** The custom property, such as --color-canvas. */
  name: string
  /** The value written in the light theme block. */
  value: string
}

export interface TokenGroup {
  /** The comment written above the tokens in the style sheet, if any. */
  note: string
  tokens: Token[]
}

export interface TokenSet {
  colors: TokenGroup[]
  text: Token[]
  radius: Token[]
  shadow: Token[]
  font: Token[]
}

const THEME_BLOCK = /@theme(?:\s+static)?\s*\{([\s\S]*?)\n\}/g
const LINE = /\/\*([\s\S]*?)\*\/|(--[a-z0-9-]+)\s*:\s*([^;]+);/g

const clean = (comment: string) =>
  comment
    .split('\n')
    .map((l) => l.replace(/^\s*\*\s?/, '').trim())
    .filter(Boolean)
    .join(' ')

/** The tokens of the `@theme` blocks of a stylesheet: colors grouped under the comment above them, the rest by kind. */
export function parseTokens(css: string): TokenSet {
  const set: TokenSet = { colors: [], text: [], radius: [], shadow: [], font: [] }
  for (const block of css.matchAll(THEME_BLOCK)) {
    let group: TokenGroup | null = null
    for (const m of (block[1] ?? '').matchAll(LINE)) {
      if (m[1] !== undefined) {
        group = { note: clean(m[1]), tokens: [] }
        continue
      }
      const token = { name: m[2] as string, value: (m[3] as string).trim() }
      if (token.name.startsWith('--color-')) {
        if (!group || !set.colors.includes(group)) {
          group ??= { note: '', tokens: [] }
          set.colors.push(group)
        }
        group.tokens.push(token)
      } else if (token.name.startsWith('--text-') && !token.name.endsWith('--line-height')) {
        set.text.push(token)
      } else if (token.name.startsWith('--radius-')) {
        set.radius.push(token)
      } else if (token.name.startsWith('--shadow-')) {
        set.shadow.push(token)
      } else if (token.name.startsWith('--font-')) {
        set.font.push(token)
      }
    }
  }
  set.colors = set.colors.filter((g) => g.tokens.length > 0)
  return set
}

const DARK_BLOCK = /:root\[data-theme="dark"\]\s*\{([\s\S]*?)\n\}/g

/** The values the dark theme gives tokens, by custom property name. */
export function parseDarkValues(css: string): Map<string, string> {
  const out = new Map<string, string>()
  for (const block of css.matchAll(DARK_BLOCK)) {
    for (const m of (block[1] ?? '').matchAll(LINE)) {
      if (m[2]) out.set(m[2], (m[3] as string).trim())
    }
  }
  return out
}

export interface TokenUse {
  token: Token
  kind: 'color' | 'text' | 'radius' | 'shadow'
  /** The classes that use it, as written: bg-accent-soft, ring-ink/10. */
  classes: string[]
}

const PREFIXES: readonly { re: RegExp; kind: TokenUse['kind']; prefix: string }[] = [
  { re: /(?<![\w-])(?:[a-z-]+:)*(?:bg|text|ring|border(?:-[trblxy])?|outline|fill|stroke|divide|from|via|to|decoration|caret|accent|placeholder)-([a-z0-9-]+)(?:\/\d+)?(?![\w-])/g, kind: 'color', prefix: '--color-' },
  { re: /(?<![\w-])(?:[a-z-]+:)*text-([a-z0-9]+)(?![\w-])/g, kind: 'text', prefix: '--text-' },
  { re: /(?<![\w-])(?:[a-z-]+:)*rounded(?:-[trblse]{1,2})?-([a-z]+)(?![\w-])/g, kind: 'radius', prefix: '--radius-' },
  { re: /(?<![\w-])(?:[a-z-]+:)*shadow-([a-z-]+)(?![\w-])/g, kind: 'shadow', prefix: '--shadow-' },
]

/** The design tokens a piece of source uses through Tailwind classes, in the order of the token list. */
export function tokensUsed(source: string, set: TokenSet): TokenUse[] {
  const all = new Map<string, { token: Token; kind: TokenUse['kind'] }>()
  for (const t of set.colors.flatMap((g) => g.tokens)) all.set(t.name, { token: t, kind: 'color' })
  for (const t of set.text) all.set(t.name, { token: t, kind: 'text' })
  for (const t of set.radius) all.set(t.name, { token: t, kind: 'radius' })
  for (const t of set.shadow) all.set(t.name, { token: t, kind: 'shadow' })
  const found = new Map<string, Set<string>>()
  for (const p of PREFIXES) {
    for (const m of source.matchAll(p.re)) {
      const name = `${p.prefix}${m[1]}`
      const known = all.get(name)
      if (!known || known.kind !== p.kind) continue
      const classes = found.get(name) ?? new Set<string>()
      classes.add(m[0].replace(/^(?:[a-z-]+:)+/, ''))
      found.set(name, classes)
    }
  }
  return [...all.entries()]
    .filter(([name]) => found.has(name))
    .map(([name, t]) => ({ ...t, classes: [...(found.get(name) ?? [])].sort() }))
}
