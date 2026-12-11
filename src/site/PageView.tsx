import { Navigate, useNavigate, useParams } from 'react-router'
import { FileCode2, FileText } from 'lucide-react'
import { ARTICLES } from './articleBodies'
import { InlineMarkdown, Markdown, SiteCode } from './markdown'
import { DemoFrame, DocSections, OnThisPage, PageSection, PropsTable, TokensUsedTable } from './parts'
import { importLines, markdownUrl, resolveDocLink } from './helpers'
import { guideParts, practices, type DocRef } from './docs'
import { slugify } from './text'
import { MOVED, OLD_TABS, componentBySlug, componentPath, findPage, pagePath, sectionOf, type ApiRef, type ArticlePage, type ComponentPage, type ExampleRef } from './registry'
import { Badge, Button, Card, LinkList, PageHeader, Table, Td, TextAnchor, TextLink, Tr } from '@sarvika/drawingbook'

/** Links to component pages, each with its description. */
function PageLinks({ title, slugs }: { title: string; slugs: readonly string[] }) {
  const pages = slugs.map(componentBySlug).filter((p): p is ComponentPage => !!p)
  if (pages.length === 0) return null
  const list = <LinkList label={title || 'Components'} items={pages.map((p) => ({ key: p.slug, title: p.name, href: componentPath(p.slug), meta: p.description }))} />
  return title ? <PageSection title={title}>{list}</PageSection> : list
}

/** The guide section first, unless the other refs already show it. */
function withGuide(guide: DocRef | undefined, refs: readonly DocRef[] = []): DocRef[] {
  const name = guide?.sections?.[0]
  if (!guide || !name) return [...refs]
  const shown = refs.some((r) => r.file === guide.file && (!r.sections || r.sections.includes(name)))
  return shown ? [...refs] : [guide, ...refs]
}

function WhenToUse({ guide }: { guide: DocRef }) {
  const text = guideParts(guide)['When to use']
  return text ? <PageSection title="When to use"><Markdown source={text} resolve={resolveDocLink} /></PageSection> : null
}

/** The Do and Don't items of the docs, as one table with a label on each row. */
function DosAndDonts({ guide }: { guide: DocRef }) {
  const rows = practices(guide)
  if (rows.length === 0) return null
  return (
    <PageSection title="Do's and don'ts">
      <Card flush>
        <Table highlight={false} minWidth={0} columns={[{ label: 'Guidance', className: 'w-28' }, { label: 'Practice' }]}>
          {rows.map((r, i) => (
            <Tr key={i}>
              <Td className="h-auto py-3 align-top">
                <Badge tone={r.kind === 'do' ? 'green' : 'red'} variant="solid" dot={false}>{r.kind === 'do' ? 'Do' : "Don't"}</Badge>
              </Td>
              <Td className="h-auto py-3 align-top text-sm text-ink-2"><InlineMarkdown text={r.text} resolve={resolveDocLink} /></Td>
            </Tr>
          ))}
        </Table>
      </Card>
    </PageSection>
  )
}

/** The examples, each with its code behind a button, after the import line of the page's components. */
function CodeExamples({ examples, api = [] }: { examples: readonly ExampleRef[]; api?: readonly ApiRef[] }) {
  if (examples.length === 0) return null
  return (
    <PageSection title="Code examples">
      {api.length > 0 && (
        <>
          <p className="text-sm text-muted">From the package, after <code className="font-mono">npm install @sarvika/drawingbook</code>. Import the styles once, too: see About.</p>
          <SiteCode language="tsx" label="Import">{importLines(api)}</SiteCode>
        </>
      )}
      {examples.map((ex) => <DemoFrame key={ex.ref} ex={ex} />)}
    </PageSection>
  )
}

/** A component page: components, when to use, code examples, do's and don'ts, then the rest of the guidance, its own body, props, tokens and accessibility. */
function ComponentBody({ page }: { page: ComponentPage }) {
  const [first] = page.examples
  const Body = page.body ? ARTICLES[page.body] : undefined
  const names = page.api.flatMap((a) => a.names)
  return (
    <div data-page-content className="flex flex-col gap-10 border-t border-line pt-8">
      <PageSection title="Components">
        {names.length > 0 && (
          <p className="flex flex-wrap gap-2 text-sm text-muted">
            {names.map((n) => <TextAnchor key={n} href={`#props-${slugify(n)}`} className="font-mono">{n}</TextAnchor>)}
          </p>
        )}
        {first && <DemoFrame ex={first} />}
      </PageSection>
      <WhenToUse guide={page.guide} />
      <CodeExamples examples={page.examples} api={page.api} />
      <DosAndDonts guide={page.guide} />
      <DocSections refs={withGuide(page.guide, page.usage)} />
      {Body && <Body />}
      {page.api.length > 0 && (
        <PageSection title="Props">
          <p className="text-sm text-muted">Read from the declarations in the component files. A <span className="text-bad">*</span> marks a required prop.</p>
          {page.api.flatMap((a) => a.names.map((n) => <PropsTable key={`${a.file}:${n}`} file={a.file} name={n} />))}
        </PageSection>
      )}
      <PageSection title="Tokens">
        <p className="text-sm text-muted">The design tokens behind the classes in the source of {names.map((n, i) => <span key={n}>{i > 0 && ', '}<code className="font-mono">{n}</code></span>)}, read from the component files. Values are those of tokens.css in each theme.</p>
        {page.api.length > 0 ? <TokensUsedTable api={page.api} /> : <p className="text-sm text-muted">This component comes from a library and is styled through options.</p>}
      </PageSection>
      {page.style && page.style.length > 0 && <DocSections refs={page.style} />}
      {page.accessibility && page.accessibility.length > 0 ? (
        <DocSections refs={page.accessibility} />
      ) : (
        <PageSection title="Accessibility">
          <p className="text-base text-ink-2">
            The design docs have no notes for this component yet. It follows the rules every component follows: see <TextLink to={pagePath('patterns', 'keyboard')}>Keyboard</TextLink>.
          </p>
        </PageSection>
      )}
      <PageLinks title="Related" slugs={page.related ?? []} />
    </div>
  )
}

/**
 * An article page in the same order: the components it is built from (or, on a foundation page, its tokens), when to
 * use, code examples, do's and don'ts, then the rest of its docs. Getting started pages have no guidance.
 */
function ArticleBody({ page }: { page: ArticlePage }) {
  const Body = page.body ? ARTICLES[page.body] : undefined
  const examples = page.examples ?? []
  const components = page.components ?? []
  const bodyFirst = !!page.guide && components.length === 0
  return (
    <div data-page-content className="flex flex-col gap-10 border-t border-line pt-8">
      {components.length > 0 && (
        <PageSection title="Components">
          <PageLinks title="" slugs={components} />
          {examples[0] && <DemoFrame ex={examples[0]} />}
        </PageSection>
      )}
      {bodyFirst && Body && <Body />}
      {page.guide && <WhenToUse guide={page.guide} />}
      {page.guide ? <CodeExamples examples={examples} /> : null}
      {page.guide && <DosAndDonts guide={page.guide} />}
      <DocSections refs={withGuide(page.guide, page.docs)} />
      {!bodyFirst && Body && <Body />}
      {!page.guide && examples.length > 0 && (
        <PageSection title="Examples">
          {examples.map((ex) => <DemoFrame key={ex.ref} ex={ex} />)}
        </PageSection>
      )}
    </div>
  )
}

export function NotFound({ path }: { path?: string }) {
  const navigate = useNavigate()
  return (
    <div className="py-16">
      <PageHeader
        eyebrow={<code className="font-mono">{path}</code>}
        title="This address is not a page of Drawing Book"
        description="Links inside the demos point to pages of a sample app, which this site does not have."
        actions={<>
          <Button onClick={() => navigate(-1)}>Go back</Button>
          <Button variant="primary" onClick={() => navigate('/')}>Home</Button>
        </>}
      />
    </div>
  )
}

export default function PageView() {
  const params = useParams()
  const found = findPage(params.group ?? '', params.slug ?? '')
  const moved = MOVED[`${params.group}/${params.slug}`]
  const oldTab = params.tab === undefined ? undefined : OLD_TABS[params.tab]
  if (!found && moved) return <Navigate to={`${moved}${params.tab ? `/${params.tab}` : ''}`} replace />
  if (!found || (params.tab && (oldTab === undefined || found.page.kind !== 'component'))) return <NotFound path={`/${[params.group, params.slug, params.tab].filter(Boolean).join('/')}`} />
  const { group, page } = found
  // The tabs of a component page are sections of it now
  if (params.tab) return <Navigate to={`${pagePath(group.id, page.slug)}${oldTab ? `#${oldTab}` : ''}`} replace />
  const sources = page.kind === 'component' ? [...new Set(page.api.map((a) => a.file))] : []
  return (
    <div className="flex gap-10">
      <article className="min-w-0 flex-1">
        <div className="pb-6">
          <PageHeader
            eyebrow={[group.label, sectionOf(group, page.slug)?.label].filter(Boolean).join(' · ')}
            title={page.name}
            description={page.description}
            actions={page.kind === 'component' && <Badge tone="green">Stable</Badge>}
          >
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-subtle">
              {sources.map((s) => <span key={s} className="flex items-center gap-1.5"><FileCode2 className="size-3.5" aria-hidden /><code className="font-mono">drawingbook-react/src/{s}</code></span>)}
              {/* A file, not a page of the router: the anchor loads it */}
              <TextAnchor href={markdownUrl(pagePath(group.id, page.slug))} className="flex items-center gap-1.5"><FileText className="size-3.5" aria-hidden />Markdown</TextAnchor>
            </div>
          </PageHeader>
        </div>
        {/* Keyed by page, so the demos and their state start over on another page */}
        {page.kind === 'component' ? <ComponentBody key={`${group.id}/${page.slug}`} page={page} /> : <ArticleBody key={`${group.id}/${page.slug}`} page={page} />}
      </article>
      <aside className="sticky top-20 hidden max-h-[calc(100vh-8rem)] w-52 flex-none self-start overflow-y-auto xl:block">
        <OnThisPage deps={`${group.id}/${page.slug}`} />
      </aside>
    </div>
  )
}
