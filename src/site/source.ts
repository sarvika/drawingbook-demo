// Reading the source of the components and of the examples: a function's text, its props and the design tokens its
// classes use. Plain text scanning, enough for the way the components are written.
import { LIBRARY } from './meta'

/** The source of a @sarvika/drawingbook file by its path under src/, such as "components/ui.tsx". */
export const componentSource = (path: string): string | undefined => LIBRARY.sources[path]

const OPEN: Record<string, string> = { '(': ')', '{': '}', '[': ']', '<': '>' }

/** The index just after the bracket that closes the one at `start`, skipping strings, template literals and comments. */
export function matchBracket(text: string, start: number): number {
  const stack: string[] = []
  for (let i = start; i < text.length; i++) {
    const c = text[i] as string
    if (c === '/' && text[i + 1] === '/') {
      i = text.indexOf('\n', i)
      if (i < 0) return text.length
      continue
    }
    if (c === '/' && text[i + 1] === '*') {
      i = text.indexOf('*/', i + 2) + 1
      continue
    }
    if (c === '"' || c === "'" || c === '`') {
      for (i++; i < text.length && text[i] !== c; i++) if (text[i] === '\\') i++
      continue
    }
    // An arrow's > closes nothing; < is a bracket only for generics, which the caller starts on
    if (c === '>' && text[i - 1] === '=') continue
    if (c === '<' && stack[stack.length - 1] !== '>' && i !== start) continue
    if (c in OPEN) stack.push(OPEN[c] as string)
    else if (c === stack[stack.length - 1]) {
      stack.pop()
      if (stack.length === 0) return i + 1
    }
  }
  return text.length
}

const DECLARATION = (name: string) => new RegExp(`export\\s+(?:default\\s+)?(?:function\\s+${name}\\b|const\\s+${name}\\s*=)`)

/** The whole text of a top-level function or const named `name`, from `export` to its closing brace or parenthesis. */
export function declarationText(text: string, name: string): string | null {
  const m = DECLARATION(name).exec(text)
  if (!m) return null
  const start = m.index
  let i = start + m[0].length
  if (text[i] === '<') i = matchBracket(text, i)
  const paren = text.indexOf('(', i)
  const afterParams = matchBracket(text, paren)
  // The body: a { block for a function, or the arrow's body for a const
  const rest = text.slice(afterParams)
  const body = /^[^{(]*?(=>\s*)?([{(])/.exec(rest)
  if (!body) return text.slice(start, afterParams)
  const open = afterParams + body[0].length - 1
  return text.slice(start, matchBracket(text, open))
}

/** The index of the end of the top-level statement that starts at `start`: the first line break outside brackets and strings that is followed by a new statement. */
function statementEnd(text: string, start: number): number {
  for (let i = start; i < text.length; i++) {
    const c = text[i] as string
    if (c === '(' || c === '{' || c === '[') {
      i = matchBracket(text, i) - 1
    } else if (c === '"' || c === "'" || c === '`') {
      for (i++; i < text.length && text[i] !== c; i++) if (text[i] === '\\') i++
    } else if (c === '\n' && /[^\s.)]/.test(text[i + 1] ?? '')) {
      return i
    }
  }
  return text.length
}

/**
 * The helpers of a file that the example's code uses, directly or through each other, in file order: top-level
 * functions and consts that are not exported. Consts named in capitals are sample data and stay out.
 */
function localHelpers(text: string, code: string): string[] {
  const found = [...text.matchAll(/^(?:(\/\*\*(?:[^*]|\*(?!\/))*\*\/)\n)?(?:function|const)\s+([A-Za-z_$][\w$]*)/gm)]
    .filter((m) => !/^[A-Z0-9_]+$/.test(m[2] as string))
    .map((m) => ({ name: m[2] as string, at: m.index, text: text.slice(m.index, statementEnd(text, m.index + (m[1] ? m[1].length + 1 : 0))).trimEnd() }))
  // A name used as a value: not part of a longer name, a property, a JSX attribute or an object key
  const uses = (source: string, name: string) => new RegExp(`(?<![\\w$.])${name.replace(/\$/g, '\\$')}(?![\\w$]|\\s*=(?![=>])|:)`).test(source)
  const used = new Set<string>()
  const queue = [code]
  while (queue.length > 0) {
    const source = queue.pop() as string
    for (const h of found) {
      if (used.has(h.name) || !uses(source, h.name)) continue
      used.add(h.name)
      queue.push(h.text)
    }
  }
  return found.filter((h) => used.has(h.name)).sort((a, b) => a.at - b.at).map((h) => h.text)
}

/**
 * The source of an example function, with its `export` keyword dropped, as a reader would copy it. The file's own
 * helpers it uses come first, so the code shows everything it calls.
 */
export function exampleCode(text: string, name: string): string {
  const code = (declarationText(text, name) ?? '').replace(/^export\s+/, '')
  if (!code) return ''
  return [...localHelpers(text, code), code].join('\n\n')
}

export interface Prop {
  name: string
  type: string
  optional: boolean
  default?: string
  description?: string
}

export interface PropsInfo {
  props: Prop[]
  /** Types from outside the file whose props are also accepted, such as ButtonHTMLAttributes<HTMLButtonElement>. */
  extends: string[]
}

/** Splits at the top-level occurrences of `sep`. */
function splitTop(text: string, sep: string): string[] {
  const out: string[] = []
  let depth = 0
  let last = 0
  for (let i = 0; i < text.length; i++) {
    const c = text[i] as string
    if (c === '"' || c === "'" || c === '`') {
      for (i++; i < text.length && text[i] !== c; i++) if (text[i] === '\\') i++
      continue
    }
    if ('({[<'.includes(c)) depth++
    else if (')}]'.includes(c) || (c === '>' && text[i - 1] !== '=')) depth--
    else if (depth === 0 && text.startsWith(sep, i)) {
      out.push(text.slice(last, i))
      last = i + sep.length
    }
  }
  out.push(text.slice(last))
  return out.map((s) => s.trim()).filter(Boolean)
}

const clean = (comment: string) =>
  comment
    .replace(/^\/\*\*|\*\/$/g, '')
    .split('\n')
    .map((l) => l.replace(/^\s*\*\s?/, '').trim())
    .join(' ')
    .replace(/\{@code ([^}]+)\}/g, '`$1`')
    .trim()

/** The members of a type literal's body (the text between its braces). */
export function parseMembers(body: string): Prop[] {
  const props: Prop[] = []
  let doc: string | undefined
  let i = 0
  while (i < body.length) {
    const rest = body.slice(i)
    const space = /^[\s;,]+/.exec(rest)
    if (space) {
      i += space[0].length
      continue
    }
    if (rest.startsWith('/**')) {
      const end = body.indexOf('*/', i) + 2
      doc = clean(body.slice(i, end))
      i = end
      continue
    }
    if (rest.startsWith('//') || rest.startsWith('/*')) {
      i = rest.startsWith('//') ? body.indexOf('\n', i) : body.indexOf('*/', i) + 2
      if (i <= 0) break
      continue
    }
    // One member: up to a top-level ; or , or a line end not followed by a | or & that continues the type
    let depth = 0
    let j = i
    for (; j < body.length; j++) {
      const c = body[j] as string
      if (c === '"' || c === "'" || c === '`') {
        for (j++; j < body.length && body[j] !== c; j++) if (body[j] === '\\') j++
        continue
      }
      if (c === '/' && body[j + 1] === '*' && depth === 0) break
      if ('({[<'.includes(c)) depth++
      else if (')}]'.includes(c) || (c === '>' && body[j - 1] !== '=')) depth--
      else if (depth === 0 && (c === ';' || c === ',')) break
      else if (depth === 0 && c === '\n' && !/^\s*[|&]/.test(body.slice(j + 1))) break
    }
    const member = body.slice(i, j).trim()
    const m = /^(?:readonly\s+)?('[^']+'|"[^"]+"|[A-Za-z_$][\w$]*)(\?)?\s*:\s*([\s\S]+)$/.exec(member)
    if (m) props.push({ name: (m[1] as string).replace(/['"]/g, ''), optional: !!m[2], type: (m[3] as string).replace(/\s+/g, ' ').trim(), description: doc })
    doc = undefined
    i = j + 1
  }
  return props
}

/**
 * The props of a union: every prop of any branch, required only when every branch requires it, with the types the
 * branches give it.
 */
function resolveUnion(text: string, branches: string[], seen: Set<string>): PropsInfo {
  const infos = branches.map((b) => resolveType(text, b, new Set(seen)))
  const byName = new Map<string, Prop>()
  for (const info of infos) {
    for (const p of info.props) {
      const known = byName.get(p.name)
      const inAll = infos.every((i) => i.props.some((q) => q.name === p.name && !q.optional))
      if (!known) byName.set(p.name, { ...p, optional: !inAll })
      else if (!known.type.split(' | ').includes(p.type)) known.type = `${known.type} | ${p.type}`
      if (known && !known.description) known.description = p.description
    }
  }
  return { props: [...byName.values()], extends: [...new Set(infos.flatMap((i) => i.extends))] }
}

/** The props of a named type, following local interfaces, type aliases, `extends`, `&`, `|`, Omit and Pick. */
function resolveType(text: string, type: string, seen: Set<string>): PropsInfo {
  const info: PropsInfo = { props: [], extends: [] }
  const branches = splitTop(type, '|')
  if (branches.length > 1) return resolveUnion(text, branches, seen)
  for (const part of splitTop(type, '&')) {
    if (part.startsWith('(') && matchBracket(part, 0) === part.length) {
      const sub = resolveType(text, part.slice(1, -1).trim(), seen)
      info.props.push(...sub.props)
      info.extends.push(...sub.extends)
      continue
    }
    if (part.startsWith('{')) {
      info.props.push(...parseMembers(part.slice(1, matchBracket(part, 0) - 1)))
      continue
    }
    const util = /^(Omit|Pick|Partial|Readonly)<([\s\S]+)>$/.exec(part)
    if (util) {
      const [inner, keys = ''] = splitTop(util[2] as string, ',')
      const names = new Set([...keys.matchAll(/'([^']+)'/g)].map((k) => k[1] as string))
      const sub = resolveType(text, inner ?? '', seen)
      if (util[1] === 'Omit') sub.props = sub.props.filter((p) => !names.has(p.name))
      if (util[1] === 'Pick') sub.props = sub.props.filter((p) => names.has(p.name))
      if (util[1] === 'Partial') sub.props = sub.props.map((p) => ({ ...p, optional: true }))
      info.props.push(...sub.props)
      info.extends.push(...sub.extends.map((e) => (util[1] === 'Pick' ? `${e} (${[...names].join(', ')})` : e)))
      continue
    }
    const name = /^[A-Za-z_$][\w$]*/.exec(part)?.[0] ?? part
    if (seen.has(name)) continue
    seen.add(name)
    const iface = new RegExp(`interface\\s+${name}\\b(?:<[^>{]*>)?\\s*(?:extends\\s+([^{]+))?\\{`).exec(text)
    if (iface) {
      const open = iface.index + iface[0].length - 1
      for (const base of splitTop(iface[1] ?? '', ',')) {
        const sub = resolveType(text, base, seen)
        info.props.push(...sub.props)
        info.extends.push(...sub.extends)
      }
      info.props.push(...parseMembers(text.slice(open + 1, matchBracket(text, open) - 1)))
      continue
    }
    const alias = new RegExp(`type\\s+${name}\\b(?:<[^>=]*>)?\\s*=\\s*`).exec(text)
    if (alias) {
      const start = alias.index + alias[0].length
      // The alias ends at the next line that starts at the margin, other than a closing bracket of the alias itself
      const end = text.slice(start).search(/\n(?=[^\s)\]}>])/)
      const sub = resolveType(text, text.slice(start, end < 0 ? undefined : start + end).trim(), seen)
      info.props.push(...sub.props)
      info.extends.push(...sub.extends)
      continue
    }
    info.extends.push(part)
  }
  return info
}

/** The props a component takes, with their defaults, read from its declaration and the types in the same file. */
export function componentProps(text: string, name: string): PropsInfo | null {
  const decl = declarationText(text, name)
  if (!decl) return null
  const open = decl.indexOf('(')
  const params = decl.slice(open + 1, matchBracket(decl, open) - 1).trim()
  if (!params) return { props: [], extends: [] }
  const defaults = new Map<string, string>()
  let type: string
  if (params.startsWith('{')) {
    const end = matchBracket(params, 0)
    for (const binding of splitTop(params.slice(1, end - 1), ',')) {
      const d = /^('[^']+'|[\w$]+)(?:\s*:\s*[\w$]+)?\s*=\s*([\s\S]+)$/.exec(binding)
      if (d) defaults.set((d[1] as string).replace(/'/g, ''), (d[2] as string).trim())
    }
    type = params.slice(end).replace(/^\s*:\s*/, '')
  } else {
    type = params.replace(/^[\w$]+\s*:\s*/, '')
  }
  const info = resolveType(text, type.trim(), new Set())
  const byName = new Map<string, Prop>()
  for (const p of info.props) byName.set(p.name, { ...p, default: defaults.get(p.name) })
  return { props: [...byName.values()], extends: [...new Set(info.extends)] }
}

/** The top-level consts of a file whose names a text uses, so a component's class maps are read with it. */
function usedConsts(text: string, body: string): string[] {
  const out: string[] = []
  for (const m of text.matchAll(/^(?:export\s+)?const\s+([\w$]+)\s*(?::[^=]+)?=/gm)) {
    const name = m[1] as string
    if (!new RegExp(`\\b${name}\\b`).test(body.slice(body.indexOf('('))) || out.length > 40) continue
    const start = m.index ?? 0
    const next = text.slice(start + 1).search(/\n(?=(export\s|const\s|function\s|interface\s|type\s|\/\*\*))/)
    out.push(text.slice(start, next < 0 ? undefined : start + 1 + next))
  }
  return out
}

/** The text a component's look comes from: its declaration and the class maps it uses. */
export function styleSource(text: string, name: string): string {
  const decl = declarationText(text, name) ?? ''
  return [decl, ...usedConsts(text, decl)].join('\n')
}
