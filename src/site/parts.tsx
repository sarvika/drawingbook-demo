import { useEffect, useId, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from 'react'
import { useLocation } from 'react-router'
import { ChevronLeft, ChevronRight, Code2, Maximize2, Minimize2 } from 'lucide-react'
import { componentProps, componentSource, styleSource } from './source'
import { CodeBlock, Markdown } from './markdown'
import { slugify } from './text'
import { resolveDocLink } from './helpers'
import { docMarkdown, type DocRef } from './docs'
import { example } from './examples'
import { H2 } from './articles'
import { ColorCode, ColorText } from './ColorCode'
import { hasColor } from './colors'
import { DARK, TOKENS, themeValues } from './themeTokens'
import { tokensUsed, type TokenUse } from '../tokens'
import type { ApiRef, ExampleRef, ExampleVariant } from './registry'
import { RoutingProvider, cx, toast, type LinkProps } from 'drawingbook-react'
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
 * for each over the canvas; the canvas, its code and full screen show the chosen one.
 */
export function DemoFrame({ ex, id, defaultCode = false }: { ex: ExampleRef; id?: string; defaultCode?: boolean }) {
  const tabsId = useId()
  const [current, setCurrent] = useState(ex.ref)
  const variant = ex.variants?.find((v) => v.ref === current)
  const { Component, code } = example(current)
  const fullTitle = variant ? `${ex.title}: ${variant.label}` : ex.title
  const [showCode, setShowCode] = useState(defaultCode)
  const [full, setFull] = useState(false)
  const enterButton = useRef<HTMLButtonElement>(null)
  const exitButton = useRef<HTMLButtonElement>(null)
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
    if (full) exitButton.current?.focus()
    else if (wasFull.current) enterButton.current?.focus()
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
      {ex.variants && <VariantTabs id={tabsId} label={ex.title} variants={ex.variants} value={current} onChange={setCurrent} />}
      <div
        className="overflow-hidden rounded-float bg-surface shadow-card"
        role={ex.variants ? 'tabpanel' : undefined}
        id={ex.variants ? `${tabsId}-panel` : undefined}
        aria-labelledby={ex.variants ? `${tabsId}-${current}` : undefined}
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
              <button ref={exitButton} type="button" onClick={exit} className={frameButton}>
                <Minimize2 className="size-3.5" aria-hidden />Exit full screen
              </button>
            </div>
          )}
          <FullScreenContext.Provider value={full}>
            <div className={cx('demo-canvas bg-canvas/40 p-6 sm:p-8', full && 'min-h-0 flex-1 overflow-auto')}>
              <RoutingProvider link={ExampleLink} navigate={showAddress}>
                {Component ? <Component key={current} /> : <p className="text-sm text-bad">Missing example {current}</p>}
              </RoutingProvider>
            </div>
          </FullScreenContext.Provider>
        </div>
        <div className="flex items-center justify-end gap-1 border-t border-line-soft px-3 py-1.5">
          <button ref={enterButton} type="button" onClick={enter} className={frameButton}>
            <Maximize2 className="size-3.5" aria-hidden />Full screen
          </button>
          <button type="button" aria-expanded={showCode} onClick={() => setShowCode((s) => !s)} className={frameButton}>
            <Code2 className="size-3.5" aria-hidden />{showCode ? 'Hide code' : 'Show code'}
          </button>
        </div>
        {showCode && <CodeBlock code={code} language="tsx" className="rounded-none" />}
      </div>
    </section>
  )
}

/**
 * The variants of an example as underlined tabs, like the page tabs a size smaller. The arrow keys, Home and End move
 * between them. When they do not fit, the row scrolls without a scrollbar and shows an arrow button at each end that
 * has more tabs.
 */
function VariantTabs({ id, label, variants, value, onChange }: { id: string; label: string; variants: readonly ExampleVariant[]; value: string; onChange: (ref: string) => void }) {
  const row = useRef<HTMLDivElement>(null)
  const [more, setMore] = useState({ left: false, right: false })

  const measure = () => {
    const el = row.current
    if (!el) return
    setMore({ left: el.scrollLeft > 1, right: el.scrollLeft + el.clientWidth < el.scrollWidth - 1 })
  }

  useEffect(() => {
    const el = row.current
    if (!el) return
    measure()
    const sizes = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure)
    sizes?.observe(el)
    return () => sizes?.disconnect()
  }, [])

  // The chosen tab is kept in view
  useEffect(() => {
    document.getElementById(`${id}-${value}`)?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
  }, [id, value])

  const page = (dir: -1 | 1) => {
    const el = row.current
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: 'smooth' })
  }

  const onKeyDown = (e: ReactKeyboardEvent) => {
    const i = variants.findIndex((v) => v.ref === value)
    const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: variants.length - 1 }[e.key]
    if (next === undefined) return
    e.preventDefault()
    const to = variants[(next + variants.length) % variants.length]
    if (!to) return
    onChange(to.ref)
    document.getElementById(`${id}-${to.ref}`)?.focus()
  }

  const arrow = (dir: -1 | 1) => (
    <div className={cx('pointer-events-none absolute inset-y-0 flex items-center', dir < 0 ? 'left-0 bg-gradient-to-r pr-6' : 'right-0 bg-gradient-to-l pl-6', 'from-canvas from-60% to-transparent')}>
      <button
        type="button"
        tabIndex={-1}
        aria-label={dir < 0 ? 'Earlier variants' : 'More variants'}
        onClick={() => page(dir)}
        className="pointer-events-auto grid size-7 cursor-pointer place-items-center rounded-full bg-surface text-muted shadow-card ring-1 ring-line hover:text-ink"
      >
        {dir < 0 ? <ChevronLeft className="size-4" aria-hidden /> : <ChevronRight className="size-4" aria-hidden />}
      </button>
    </div>
  )

  return (
    <div className="relative border-b border-line">
      <div ref={row} role="tablist" aria-label={label} onKeyDown={onKeyDown} onScroll={measure} className="-mb-px flex gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {variants.map((v) => {
          const selected = v.ref === value
          return (
            <button
              key={v.ref}
              id={`${id}-${v.ref}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`${id}-panel`}
              tabIndex={selected ? 0 : -1}
              onClick={() => onChange(v.ref)}
              className={cx('flex flex-none cursor-pointer flex-col items-start border-b-2 px-3 pb-2 pt-1 text-left transition-colors', selected ? 'border-accent text-ink' : 'border-transparent text-muted hover:text-ink')}
            >
              <span className="text-sm font-medium">{v.label}</span>
              {v.description && <span className="hidden text-xs text-subtle md:block">{v.description}</span>}
            </button>
          )
        })}
      </div>
      {more.left && arrow(-1)}
      {more.right && arrow(1)}
    </div>
  )
}

const frameButton = 'inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-item px-2 text-xs font-medium text-muted hover:bg-hover hover:text-ink'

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
        <div className="overflow-x-auto rounded-control bg-surface ring-1 ring-line">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead className="bg-panel">
              <tr>
                {['Prop', 'Type', 'Default', 'Description'].map((h) => <th key={h} className="border-b border-line px-3 py-2 font-semibold text-ink">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {info.props.map((p) => (
                <tr key={p.name} className="border-b border-line-soft last:border-0">
                  <td className="whitespace-nowrap px-3 py-2 align-top font-mono text-ink">{p.name}{!p.optional && <span className="text-bad" title="Required">*</span>}</td>
                  <td className="max-w-xs px-3 py-2 align-top font-mono text-xs text-accent-ink">{p.type}</td>
                  <td className="whitespace-nowrap px-3 py-2 align-top font-mono text-xs text-muted">{p.default ?? '—'}</td>
                  <td className="px-3 py-2 align-top text-ink-2">{p.description ?? ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {info.extends.length > 0 && (
            <p className="border-t border-line-soft px-3 py-2 text-xs text-muted">Also takes the props of {info.extends.map((e, i) => <span key={e}>{i > 0 && ', '}<code className="font-mono">{e}</code></span>)}.</p>
          )}
        </div>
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
    <div className="overflow-x-auto rounded-control bg-surface ring-1 ring-line">
      <table className="w-full min-w-[640px] border-collapse text-left text-sm">
        <thead className="bg-panel">
          <tr>
            {['Token', 'Kind', 'Classes', 'Light', 'Dark'].map((h) => <th key={h} className="border-b border-line px-3 py-2 font-semibold text-ink">{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {used.map((u) => {
            const v = themeValues(u.token)
            return (
              <tr key={u.token.name} className="border-b border-line-soft last:border-0">
                <td className="whitespace-nowrap px-3 py-2 align-top font-mono text-ink">{u.token.name}</td>
                <td className="px-3 py-2 align-top text-muted">{KIND_LABEL[u.kind]}</td>
                <td className="px-3 py-2 align-top font-mono text-xs text-ink-2">{u.classes.join(' ')}</td>
                <td className="px-3 py-2 align-top"><TokenValue kind={u.kind} value={v.light} /></td>
                <td className="px-3 py-2 align-top">{DARK.has(u.token.name) ? <TokenValue kind={u.kind} value={v.dark} /> : <span className="text-xs text-subtle">Same</span>}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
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
      <H2 id={slugify(title)}>{title}</H2>
      {children}
    </section>
  )
}
