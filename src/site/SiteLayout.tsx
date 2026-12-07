import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router'
import { ChevronDown, Menu, Search, X } from 'lucide-react'
import { GROUPS, pagePath, type Group, type Page, type Section } from './registry'
import { LIBRARY } from './meta'
import { searchPages } from './search'
import { GitHubLink, REPO_URL } from './GitHubLink'
import { cx, ThemeSwitch } from 'drawingbook-react'

function SiteSearch() {
  const [q, setQ] = useState('')
  const [active, setActive] = useState(0)
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const id = useId()
  const results = useMemo(() => searchPages(q), [q])
  const go = (to: string) => {
    navigate(to)
    setQ('')
    setOpen(false)
  }
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((a) => Math.min(results.length - 1, a + 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((a) => Math.max(0, a - 1))
    } else if (e.key === 'Enter' && results[active]) {
      go(results[active].to)
    } else if (e.key === 'Escape') {
      setQ('')
      setOpen(false)
    }
  }
  const shown = open && q.trim() !== ''
  return (
    <div className="relative w-full max-w-sm">
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-subtle" aria-hidden />
      <input
        type="search"
        role="combobox"
        aria-label="Search Drawing Book"
        aria-expanded={shown}
        aria-controls={id}
        aria-activedescendant={shown && results[active] ? `${id}-${active}` : undefined}
        placeholder="Search components and guides"
        value={q}
        onChange={(e) => {
          setQ(e.target.value)
          setActive(0)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => window.setTimeout(() => setOpen(false), 120)}
        onKeyDown={onKeyDown}
        className="h-9 w-full rounded-full bg-field-bg pl-9 pr-3 text-base text-ink outline-none ring-1 ring-field placeholder:text-subtle hover:ring-field-hover focus:ring-2 focus:ring-accent/50"
      />
      {shown && (
        <ul id={id} role="listbox" aria-label="Pages" className="pop-in absolute inset-x-0 top-11 z-40 overflow-hidden rounded-control bg-surface py-1 shadow-menu ring-1 ring-line">
          {results.length === 0 && <li className="px-3 py-2 text-sm text-muted">No pages match “{q.trim()}”</li>}
          {results.map((r, i) => (
            <li
              key={r.to}
              id={`${id}-${i}`}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => {
                e.preventDefault()
                go(r.to)
              }}
              onMouseEnter={() => setActive(i)}
              className={cx('flex cursor-pointer flex-col px-3 py-2', i === active && 'bg-hover')}
            >
              <span className="text-sm font-medium text-ink">{r.page.name} <span className="font-normal text-subtle">· {r.section?.label ?? r.group.label}</span></span>
              <span className="truncate text-xs text-muted">{r.page.description}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function NavLink({ group, page, path }: { group: Group; page: Page; path: string }) {
  const to = pagePath(group.id, page.slug)
  const active = path === to || path.startsWith(`${to}/`)
  return (
    <li>
      <Link
        to={to}
        aria-current={active ? 'page' : undefined}
        className={cx('ml-3 flex h-8 items-center border-l-2 pl-4 pr-2 text-sm no-underline transition-colors', active ? 'border-accent font-medium text-ink' : 'border-line text-muted hover:border-line-strong hover:text-ink')}
      >
        {page.name}
      </Link>
    </li>
  )
}

/** A heading of the side menu. It starts folded, and opens when the current page is under it. */
function NavSection({ group, section, pages, path }: { group: Group; section: Section; pages: ReadonlyMap<string, Page>; path: string }) {
  const holdsPath = section.slugs.some((slug) => {
    const to = pagePath(group.id, slug)
    return path === to || path.startsWith(`${to}/`)
  })
  const [open, setOpen] = useState(holdsPath)
  const [seenPath, setSeenPath] = useState(path)
  if (seenPath !== path) {
    setSeenPath(path)
    if (holdsPath) setOpen(true)
  }
  const listId = useId()
  return (
    <div className="flex flex-col" role="group" aria-label={section.label}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((o) => !o)}
        className="flex h-7 cursor-pointer items-center justify-between rounded-item px-3 text-left text-xs font-medium uppercase tracking-wide text-subtle hover:bg-hover hover:text-ink"
      >
        {section.label}
        <ChevronDown className={cx('size-3.5 transition-transform', !open && '-rotate-90')} aria-hidden />
      </button>
      {open && (
        <ul id={listId} className="flex flex-col">
          {section.slugs.flatMap((slug) => {
            const p = pages.get(slug)
            return p ? [<NavLink key={slug} group={group} page={p} path={path} />] : []
          })}
        </ul>
      )}
    </div>
  )
}

function NavGroup({ group, path }: { group: Group; path: string }) {
  const here = path.startsWith(`/${group.id}/`)
  const [open, setOpen] = useState(true)
  const listId = useId()
  const bySlug = new Map(group.pages.map((p) => [p.slug, p]))
  return (
    <div className="flex flex-col">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((o) => !o)}
        className={cx('flex h-9 cursor-pointer items-center justify-between rounded-item px-3 text-left text-sm font-semibold hover:bg-hover', here ? 'text-ink' : 'text-ink-2')}
      >
        {group.label}
        <ChevronDown className={cx('size-4 text-subtle transition-transform', !open && '-rotate-90')} aria-hidden />
      </button>
      {open && !group.sections && (
        <ul id={listId} className="flex flex-col py-1">
          {group.pages.map((p) => <NavLink key={p.slug} group={group} page={p} path={path} />)}
        </ul>
      )}
      {open && group.sections && (
        <div id={listId} className="flex flex-col gap-1 py-1">
          {group.sections.map((s) => <NavSection key={s.label} group={group} section={s} pages={bySlug} path={path} />)}
        </div>
      )}
    </div>
  )
}

function SideNav({ path }: { path: string }) {
  return (
    <nav aria-label="Drawing Book" className="flex flex-col gap-1">
      <Link to="/" aria-current={path === '/' ? 'page' : undefined} className={cx('flex h-9 items-center rounded-item px-3 text-sm font-semibold no-underline hover:bg-hover', path === '/' ? 'text-accent' : 'text-ink-2')}>Home</Link>
      {GROUPS.map((g) => <NavGroup key={g.id} group={g} path={path} />)}
    </nav>
  )
}

/** The site: a header with search, the theme and the GitHub link with its stars, the menu at the left, the page and a footer. */
export default function SiteLayout() {
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const main = useRef<HTMLElement>(null)
  useEffect(() => {
    setMenuOpen(false)
    window.scrollTo({ top: 0 })
  }, [location.pathname])
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#content" onClick={(e) => { e.preventDefault(); main.current?.focus() }} className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-item focus:bg-surface focus:px-3 focus:py-2">Skip to content</a>
      <header className="sticky top-0 z-30 border-b border-line bg-surface/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1600px] items-center gap-4 px-4 md:px-6">
          <button type="button" aria-label={menuOpen ? 'Close the menu' : 'Open the menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen((o) => !o)} className="grid size-9 cursor-pointer place-items-center rounded-item text-ink-2 hover:bg-hover lg:hidden">
            {menuOpen ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
          </button>
          <Link to="/" className="flex flex-none items-center gap-2.5 no-underline">
            <span className="grid size-8 place-items-center rounded-item bg-primary font-mono text-sm font-semibold text-on-primary" aria-hidden>D</span>
            <span className="flex flex-col leading-tight">
              <span className="text-base font-semibold text-ink">Drawing Book</span>
              <span className="text-xs text-subtle">drawingbook-react</span>
            </span>
          </Link>
          <div className="flex flex-1 justify-center"><SiteSearch /></div>
          <ThemeSwitch />
          <GitHubLink />
        </div>
      </header>
      <div className="mx-auto flex w-full max-w-[1600px] flex-1">
        <aside className={cx('w-64 flex-none border-r border-line bg-surface px-3 py-5 lg:sticky lg:top-16 lg:block lg:h-[calc(100vh-4rem)] lg:overflow-y-auto lg:bg-transparent', menuOpen ? 'fixed inset-y-0 left-0 top-16 z-20 block overflow-y-auto shadow-dialog' : 'hidden')}>
          <SideNav path={location.pathname} />
        </aside>
        <main id="content" ref={main} tabIndex={-1} className="min-w-0 flex-1 px-4 pb-20 pt-8 outline-none md:px-10">
          <Outlet />
        </main>
      </div>
      <footer className="border-t border-line bg-surface">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-4 px-6 py-6 text-sm text-muted">
          <span>Built from the sources and docs of <code className="font-mono text-xs">drawingbook-react</code> {LIBRARY.version}.</span>
          <span className="flex gap-4">
            <Link to={pagePath('getting-started', 'about')} className="text-muted underline-offset-2 hover:text-ink hover:underline">About</Link>
            <Link to={pagePath('getting-started', 'this-site')} className="text-muted underline-offset-2 hover:text-ink hover:underline">Using this site</Link>
            <Link to={pagePath('patterns', 'keyboard')} className="text-muted underline-offset-2 hover:text-ink hover:underline">Keyboard</Link>
            {/* A file, not a page of the router: the anchor loads it */}
            <a href={`${import.meta.env.BASE_URL}llms.txt`} className="text-muted underline-offset-2 hover:text-ink hover:underline">llms.txt</a>
            <a href={REPO_URL} target="_blank" rel="noreferrer" className="text-muted underline-offset-2 hover:text-ink hover:underline">GitHub</a>
          </span>
        </div>
      </footer>
    </div>
  )
}
