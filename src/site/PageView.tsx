import { Link, Navigate, useNavigate, useParams } from 'react-router'
import { ArrowRight, FileCode2, FileText } from 'lucide-react'
import { ARTICLES } from './articleBodies'
import { CodeBlock } from './markdown'
import { DemoFrame, DocSections, OnThisPage, PageSection, PropsTable, TokensUsedTable } from './parts'
import { importLines, markdownUrl } from './helpers'
import { GROUPS, MOVED, TABS, findPage, pagePath, sectionOf, type ComponentPage, type Group, type Page, type TabId } from './registry'
import { Badge, Button, cx } from 'drawingbook-react'

const isTab = (t: string | undefined): t is TabId => TABS.some((x) => x.id === t)

/** Links to other pages, as cards. */
function Related({ slugs }: { slugs: readonly string[] }) {
  const pages = slugs
    .map((s) => GROUPS.flatMap((g) => g.pages.map((p) => ({ g, p }))).find((x) => x.p.slug === s))
    .filter((x): x is { g: Group; p: Page } => !!x)
  if (pages.length === 0) return null
  return (
    <PageSection title="Related">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {pages.map(({ g, p }) => (
          <Link key={p.slug} to={pagePath(g.id, p.slug)} className="lift group flex flex-col gap-1 rounded-float bg-surface p-4 no-underline shadow-card">
            <span className="flex items-center justify-between text-base font-semibold text-ink">{p.name}<ArrowRight className="size-4 text-subtle transition-transform group-hover:translate-x-0.5" aria-hidden /></span>
            <span className="text-sm text-muted">{p.description}</span>
          </Link>
        ))}
      </div>
    </PageSection>
  )
}

function UsageTab({ page }: { page: ComponentPage }) {
  const [first, ...rest] = page.examples
  return (
    <>
      {first && (
        <PageSection title="Live demo">
          <DemoFrame ex={first} />
        </PageSection>
      )}
      <PageSection title="Overview">
        <p className="max-w-3xl text-base text-ink-2">{page.description}</p>
      </PageSection>
      {page.usage && page.usage.length > 0 && <DocSections refs={page.usage} />}
      {rest.length > 0 && (
        <PageSection title="Examples">
          {rest.map((ex) => <DemoFrame key={ex.ref} ex={ex} />)}
        </PageSection>
      )}
      <Related slugs={page.related ?? []} />
    </>
  )
}

function StyleTab({ page }: { page: ComponentPage }) {
  return (
    <>
      <PageSection title="Tokens">
        <p className="max-w-3xl text-sm text-muted">The design tokens behind the classes in the source of {page.api.flatMap((a) => a.names).map((n, i) => <span key={n}>{i > 0 && ', '}<code className="font-mono">{n}</code></span>)}, read from the component files. Values are those of tokens.css in each theme.</p>
        {page.api.length > 0 ? <TokensUsedTable api={page.api} /> : <p className="text-sm text-muted">This component comes from a library and is styled through options; see the Usage tab.</p>}
      </PageSection>
      {page.style && page.style.length > 0 && <DocSections refs={page.style} />}
    </>
  )
}

function CodeTab({ page }: { page: ComponentPage }) {
  return (
    <>
      {page.api.length > 0 && (
        <PageSection title="Import">
          <p className="text-sm text-muted">From the package, after <code className="font-mono">npm install drawingbook-react</code>. Import the styles once, too: see About.</p>
          <CodeBlock code={importLines(page.api)} language="tsx" />
        </PageSection>
      )}
      <PageSection title="Examples">
        {page.examples.map((ex) => <DemoFrame key={ex.ref} ex={ex} defaultCode />)}
      </PageSection>
      {page.api.length > 0 && (
        <PageSection title="Props">
          <p className="text-sm text-muted">Read from the declarations in the component files. A <span className="text-bad">*</span> marks a required prop.</p>
          {page.api.flatMap((a) => a.names.map((n) => <PropsTable key={`${a.file}:${n}`} file={a.file} name={n} />))}
        </PageSection>
      )}
    </>
  )
}

function AccessibilityTab({ page }: { page: ComponentPage }) {
  return page.accessibility && page.accessibility.length > 0 ? (
    <DocSections refs={page.accessibility} />
  ) : (
    <PageSection title="Accessibility">
      <p className="max-w-3xl text-base text-ink-2">
        The design docs have no notes for this component yet. It follows the rules every component follows: see <Link to={pagePath('patterns', 'keyboard')} className="text-accent underline underline-offset-2">Keyboard</Link>.
      </p>
    </PageSection>
  )
}

function ComponentBody({ group, page, tab }: { group: Group; page: ComponentPage; tab: TabId }) {
  return (
    <>
      <nav aria-label="Page tabs" className="flex gap-1 overflow-x-auto border-b border-line">
        {TABS.map((t) => (
          <Link
            key={t.id}
            to={pagePath(group.id, page.slug, t.id)}
            aria-current={t.id === tab ? 'page' : undefined}
            className={cx('-mb-px flex flex-none flex-col border-b-2 px-4 pb-2.5 pt-1 no-underline transition-colors', t.id === tab ? 'border-accent text-ink' : 'border-transparent text-muted hover:text-ink')}
          >
            <span className="text-base font-medium">{t.label}</span>
            <span className="hidden text-xs text-subtle md:block">{t.description}</span>
          </Link>
        ))}
      </nav>
      <div data-page-content className="flex flex-col gap-10 pt-8">
        {tab === 'usage' && <UsageTab page={page} />}
        {tab === 'style' && <StyleTab page={page} />}
        {tab === 'code' && <CodeTab page={page} />}
        {tab === 'accessibility' && <AccessibilityTab page={page} />}
      </div>
    </>
  )
}

function ArticleBody({ page }: { page: Extract<Page, { kind: 'article' }> }) {
  const Body = page.body ? ARTICLES[page.body] : undefined
  return (
    <div data-page-content className="flex flex-col gap-10 border-t border-line pt-8">
      {page.docs && <DocSections refs={page.docs} />}
      {Body && <Body />}
      {page.examples && page.examples.length > 0 && (
        <PageSection title="Examples">
          {page.examples.map((ex) => <DemoFrame key={ex.ref} ex={ex} />)}
        </PageSection>
      )}
    </div>
  )
}

export function NotFound({ path }: { path?: string }) {
  const navigate = useNavigate()
  return (
    <div className="flex max-w-2xl flex-col gap-4 py-16">
      <span className="font-mono text-sm text-subtle">{path}</span>
      <h1 className="text-2xl font-semibold text-ink">This address is not a page of Drawing Book</h1>
      <p className="text-base text-muted">Links inside the demos point to pages of a sample app, which this site does not have.</p>
      <div className="flex gap-3">
        <Button onClick={() => navigate(-1)}>Go back</Button>
        <Button variant="primary" onClick={() => navigate('/')}>Home</Button>
      </div>
    </div>
  )
}

export default function PageView() {
  const params = useParams()
  const found = findPage(params.group ?? '', params.slug ?? '')
  const tab: TabId = isTab(params.tab) ? params.tab : 'usage'
  const moved = MOVED[`${params.group}/${params.slug}`]
  if (!found && moved) return <Navigate to={`${moved}${params.tab ? `/${params.tab}` : ''}`} replace />
  if (!found || (params.tab && (!isTab(params.tab) || found.page.kind !== 'component'))) return <NotFound path={`/${[params.group, params.slug, params.tab].filter(Boolean).join('/')}`} />
  const { group, page } = found
  const sources = page.kind === 'component' ? [...new Set(page.api.map((a) => a.file))] : []
  return (
    <div className="flex gap-10">
      <article className="min-w-0 flex-1">
        <header className="flex flex-col gap-3 pb-6">
          <span className="text-sm text-subtle">{[group.label, sectionOf(group, page.slug)?.label].filter(Boolean).join(' · ')}</span>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-semibold text-ink">{page.name}</h1>
            {page.kind === 'component' && <Badge tone="green">Stable</Badge>}
          </div>
          <p className="max-w-3xl text-lg text-muted">{page.description}</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-subtle">
            {sources.map((s) => <span key={s} className="flex items-center gap-1.5"><FileCode2 className="size-3.5" aria-hidden /><code className="font-mono">drawingbook-react/src/{s}</code></span>)}
            {/* A file, not a page of the router: the anchor loads it */}
            <a href={markdownUrl(pagePath(group.id, page.slug))} className="flex items-center gap-1.5 text-subtle underline-offset-2 hover:text-ink hover:underline"><FileText className="size-3.5" aria-hidden />Markdown</a>
          </div>
        </header>
        {/* Keyed by page, so the demos and their state start over on another page */}
        {page.kind === 'component' ? <ComponentBody key={`${group.id}/${page.slug}`} group={group} page={page} tab={tab} /> : <ArticleBody key={`${group.id}/${page.slug}`} page={page} />}
      </article>
      <aside className="sticky top-24 hidden max-h-[calc(100vh-8rem)] w-52 flex-none self-start overflow-y-auto xl:block">
        <OnThisPage deps={tab} />
      </aside>
    </div>
  )
}
