import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { useLocation } from 'react-router'
import { Code2, Maximize2, Minimize2 } from 'lucide-react'
import { componentProps, componentSource, styleSource } from './source'
import { Markdown } from './markdown'
import { slugify } from './text'
import { resolveDocLink } from './helpers'
import { docMarkdown, type DocRef } from './docs'
import { example } from './examples'
import { ColorCode, ColorText } from './ColorCode'
import { hasColor } from './colors'
import { DARK, TOKENS, themeValues } from './themeTokens'
import { tokensUsed, type TokenUse } from '../tokens'
import type { ApiRef, ExampleRef } from './registry'
import { Button, Card, CodeBlock, Collapse, RoutingProvider, SectionHeading, Table, Tabs, Td, Tr, cx, toast, type LinkProps } from '@sarvika/drawingbook'
import { DEMO_REPO_URL } from './GitHubLink'
import { FullScreenContext, enterPageFullScreen, exitPageFullScreen } from './fullScreen'

/** Sections of the docs, under the page's own headings. */
export function DocSections({ refs }: { refs: readonly DocRef[] }) {
  const text = refs.map(docMarkdown).filter(Boolean).join('\n\n')
  return text ? <Markdown source={text} resolve={resolveDocLink} /> : null
}

/** Shows where an example's link would go: its addresses are pages of a sample app, not of this site. */
const showAddress = (to: string) => toast(`Opens ${to} in an app`)

/** The link of the examples: an anchor that shows its address instead of leaving the page. */
function ExampleLink({ to, onClick, ...props }: LinkProps) {
  return (
    <a
      href={to}
      {...props}
      onClick={(e) => {
        onClick?.(e)
        e.preventDefault()
        showAddress(to)
      }}
    />
  )
}

/**
 * An example on a canvas, with buttons that show its code and put it in full screen. An example with variants has a tab
 * for each over the canvas; the canvas, its code and full screen show the chosen one. The code starts closed and slides
 * open under the canvas; it is rendered the first time it opens.
 */
export function DemoFrame({ ex, id }: { ex: ExampleRef; id?: string }) {
  const [current, setCurrent] = useState(ex.ref)
  const variant = ex.variants?.find((v) => v.ref === current)
  const { Component, code } = example(current)
  const fullTitle = variant ? `${ex.title}: ${variant.label}` : ex.title
  const [showCode, setShowCode] = useState(false)
  const [codeOpened, setCodeOpened] = useState(false)
  const codeId = useId()
  const file = current.split(':')[0] ?? ''
  const [full, setFull] = useState(false)
  // The buttons are inside these, so focus can return to them
  const enterButton = useRef<HTMLSpanElement>(null)
  const exitButton = useRef<HTMLSpanElement>(null)
  const wasFull = useRef(false)

  // While full screen: the page under it does not scroll; leaving the browser's full screen (Escape) leaves it too;
  // without the browser's full screen, Escape leaves it unless a dialog, menu or list of the example is open
  useEffect(() => {
    if (!full) return
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onChange = () => {
      if (!document.fullscreenElement) setFull(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented || document.fullscreenElement) return
      if (document.querySelector('[role="dialog"]:not([data-demo-stage]), [role="menu"], [role="listbox"]')) return
      setFull(false)
    }
    document.addEventListener('fullscreenchange', onChange)
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = overflow
      document.removeEventListener('fullscreenchange', onChange)
      document.removeEventListener('keydown', onKey)
    }
  }, [full])

  // The focus goes to the exit button on the way in and back to the full screen button on the way out
  useEffect(() => {
    if (full) exitButton.current?.querySelector('button')?.focus()
    else if (wasFull.current) enterButton.current?.querySelector('button')?.focus()
    wasFull.current = full
  }, [full])

  const enter = () => {
    setFull(true)
    enterPageFullScreen()
  }
  const exit = () => {
    setFull(false)
    exitPageFullScreen()
  }

  return (
    <section className="flex flex-col gap-2" aria-labelledby={id ? `${id}-title` : undefined}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 id={id ? `${id}-title` : undefined} className="scroll-mt-24 text-lg font-semibold text-ink">{ex.title}</h3>
      </div>
      {ex.note && <p className="-mt-1 text-sm text-muted">{ex.note}</p>}
      {ex.variants && (
        <div className="flex flex-wrap items-center gap-3">
          <Tabs size="sm" label={ex.title} options={ex.variants.map((v) => ({ value: v.ref, label: v.label }))} value={current} onChange={setCurrent} />
          {variant?.description && <span className="text-xs text-subtle">{variant.description}</span>}
        </div>
      )}
      <div
        // Clip, not hidden: hidden makes this a scroll area, and a sticky table inside would stick to it, not the window
        className="overflow-clip rounded-float bg-surface shadow-card"
        role={ex.variants ? 'tabpanel' : undefined}
        aria-label={variant ? fullTitle : undefined}
      >
        {/* The same element in both states, so the example keeps its state when it goes full screen */}
        <div
          data-demo-stage
          role={full ? 'dialog' : undefined}
          aria-modal={full || undefined}
          aria-label={full ? `${fullTitle}, full screen` : undefined}
          className={cx(full && 'fixed inset-0 z-40 flex flex-col bg-canvas')}
        >
          {full && (
            <div className="flex flex-none items-center justify-between gap-3 border-b border-line bg-surface px-4 py-2">
              <span className="truncate text-sm font-semibold text-ink">{fullTitle}</span>
              <span ref={exitButton}>
                <Button size="sm" variant="ghost" onClick={exit}><Minimize2 className="size-3.5" aria-hidden />Exit full screen</Button>
              </span>
            </div>
          )}
          <FullScreenContext.Provider value={full}>
            {/* In full screen the canvas is the scroll area, with no header above it. Its padding is on the inner
                element, so sticky headings and footers stick to its edges and rows do not show past them. */}
            <div className={cx('demo-canvas bg-canvas/40', full && 'min-h-0 flex-1 overflow-auto [--header-h:0px]')}>
              <div className="p-6 sm:p-8">
                <RoutingProvider link={ExampleLink} navigate={showAddress}>
                  {Component ? <Component key={current} /> : <p className="text-sm text-bad">Missing example {current}</p>}
                </RoutingProvider>
              </div>
            </div>
          </FullScreenContext.Provider>
        </div>
        <div className="flex items-center justify-end gap-1 border-t border-line-soft px-3 py-1.5">
          <span ref={enterButton}>
            <Button size="sm" variant="ghost" onClick={enter}><Maximize2 className="size-3.5" aria-hidden />Full screen</Button>
          </span>
          <Button
            size="sm"
            variant="ghost"
            aria-expanded={showCode}
            aria-controls={codeId}
            onClick={() => {
              setCodeOpened(true)
              setShowCode((s) => !s)
            }}
          >
            <Code2 className="size-3.5" aria-hidden />{showCode ? 'Hide code' : 'Show code'}
          </Button>
        </div>
        <Collapse open={showCode}>
          <div id={codeId}>
            {codeOpened && <CodeBlock language="tsx" tone="console" flush fileName={`examples/${file}.tsx`} fileHref={`${DEMO_REPO_URL}/blob/main/src/examples/${file}.tsx`} lineNumbers label={`Code of ${fullTitle}`}>{code}</CodeBlock>}
          </div>
        </Collapse>
      </div>
    </section>
  )
}

/** The props of a component as declared in its file. */
export function PropsTable({ file, name }: { file: string; name: string }) {
  const info = componentProps(componentSource(file) ?? '', name)
  return (
    <section className="flex flex-col gap-2">
      <h3 id={`props-${slugify(name)}`} className="scroll-mt-24 text-lg font-semibold text-ink"><code className="font-mono">{name}</code></h3>
      {!info ? (
        <p className="text-sm text-muted">The props could not be read; see <code className="font-mono">{file}</code>.</p>
      ) : info.props.length === 0 && info.extends.length === 0 ? (
        <p className="text-sm text-muted">No props.</p>
      ) : (
        <Card flush>
          <Table highlight={false} columns={[{ label: 'Prop' }, { label: 'Type' }, { label: 'Default' }, { label: 'Description' }]}>
            {info.props.map((p) => (
              <Tr key={p.name}>
                <Td className="whitespace-nowrap align-top font-mono text-sm text-ink">{p.name}{!p.optional && <span className="text-bad" title="Required">*</span>}</Td>
                <Td className="max-w-xs align-top font-mono text-xs text-accent-ink">{p.type}</Td>
                <Td className="whitespace-nowrap align-top font-mono text-xs text-muted">{p.default ?? '—'}</Td>
                <Td className="align-top text-sm text-ink-2">{p.description ?? ''}</Td>
              </Tr>
            ))}
          </Table>
          {info.extends.length > 0 && (
            <p className="border-t border-line-soft px-4 py-2 text-xs text-muted">Also takes the props of {info.extends.map((e, i) => <span key={e}>{i > 0 && ', '}<code className="font-mono">{e}</code></span>)}.</p>
          )}
        </Card>
      )}
    </section>
  )
}

const KIND_LABEL: Record<TokenUse['kind'], string> = { color: 'Color', text: 'Type size', radius: 'Corner', shadow: 'Shadow' }

/** The tokens the classes of a page's components use, with their light and dark values. */
export function TokensUsedTable({ api }: { api: readonly ApiRef[] }) {
  const source = api.flatMap((a) => a.names.map((n) => styleSource(componentSource(a.file) ?? '', n))).join('\n')
  const used = tokensUsed(source, TOKENS)
  if (used.length === 0) return <p className="text-sm text-muted">The classes of this component use no tokens directly.</p>
  return (
    <Card flush>
      <Table highlight={false} columns={[{ label: 'Token' }, { label: 'Kind' }, { label: 'Classes' }, { label: 'Light' }, { label: 'Dark' }]}>
        {used.map((u) => {
          const v = themeValues(u.token)
          return (
            <Tr key={u.token.name}>
              <Td className="whitespace-nowrap align-top font-mono text-sm text-ink">{u.token.name}</Td>
              <Td className="align-top text-sm text-muted">{KIND_LABEL[u.kind]}</Td>
              <Td className="align-top font-mono text-xs text-ink-2">{u.classes.join(' ')}</Td>
              <Td className="align-top"><TokenValue kind={u.kind} value={v.light} /></Td>
              <Td className="align-top">{DARK.has(u.token.name) ? <TokenValue kind={u.kind} value={v.dark} /> : <span className="text-xs text-subtle">Same</span>}</Td>
            </Tr>
          )
        })}
      </Table>
    </Card>
  )
}

/** The comma-separated parts of a value, such as the layers of a shadow, without the commas between them. Commas inside brackets stay. */
function layers(value: string): string[] {
  const out: string[] = []
  let depth = 0
  let start = 0
  for (let i = 0; i < value.length; i++) {
    const c = value[i]
    if (c === '(') depth++
    else if (c === ')') depth--
    else if (c === ',' && depth === 0) {
      out.push(value.slice(start, i).trim())
      start = i + 1
    }
  }
  out.push(value.slice(start).trim())
  return out
}

function TokenValue({ kind, value }: { kind: TokenUse['kind']; value: string }) {
  // A color token is one color. Other values can hold colors too (a shadow), so they are written out in full with a
  // square for each color; values without a color are cut at 40 characters.
  if (kind === 'color') return <ColorCode value={value} />
  // One line per layer
  if (hasColor(value)) {
    return (
      <code className="flex flex-col gap-0.5 font-mono text-xs text-ink-2">
        {layers(value).map((layer, i) => <span key={i}><ColorText text={layer} /></span>)}
      </code>
    )
  }
  return <code className="font-mono text-xs text-ink-2">{value.length > 40 ? `${value.slice(0, 40)}…` : value}</code>
}

/** The headings of the page's content, as links; the one in view is marked. */
export function OnThisPage({ deps }: { deps: unknown }) {
  const location = useLocation()
  const [items, setItems] = useState<{ id: string; text: string }[]>([])
  const [active, setActive] = useState<string | null>(null)
  useEffect(() => {
    const headings = Array.from(document.querySelectorAll<HTMLElement>('[data-page-content] h2[id]'))
    setItems(headings.map((h) => ({ id: h.id, text: h.textContent ?? '' })))
    if (typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
        if (visible) setActive(visible.target.id)
      },
      { rootMargin: '-80px 0px -70% 0px' },
    )
    headings.forEach((h) => observer.observe(h))
    return () => observer.disconnect()
  }, [location.pathname, deps])
  if (items.length < 2) return null
  return (
    <nav aria-label="On this page" className="flex flex-col gap-1 text-sm">
      <span className="mb-1 text-xs font-medium uppercase tracking-wide text-subtle">On this page</span>
      {items.map((i) => (
        <button
          key={i.id}
          type="button"
          onClick={() => document.getElementById(i.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
          className={cx('cursor-pointer border-l-2 py-1 pl-3 text-left transition-colors', active === i.id ? 'border-accent font-medium text-ink' : 'border-line text-muted hover:text-ink')}
        >
          {i.text}
        </button>
      ))}
    </nav>
  )
}

/** A section of a page with an h2 the "On this page" list picks up. */
export function PageSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <SectionHeading id={slugify(title)} title={title} />
      {children}
    </section>
  )
}
