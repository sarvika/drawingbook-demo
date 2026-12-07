import { useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { TOKENS } from './themeTokens'
import { CodeBlock } from './markdown'
import { themeValues } from './themeTokens'
import { pagePath } from './registry'
import { Button, cx } from 'drawingbook-react'
import { ColorCode } from './ColorCode'

/** The foundation pages and other pages with a body of their own (see articleBodies.ts). */

export function H2({ id, children }: { id: string; children: ReactNode }) {
  return <h2 id={id} className="mt-2 scroll-mt-24 text-xl font-semibold text-ink">{children}</h2>
}

function Th({ children, className }: { children?: ReactNode; className?: string }) {
  return <th className={cx('border-b border-line px-3 py-2 text-left text-sm font-semibold text-ink', className)}>{children}</th>
}

function Td({ children, className }: { children?: ReactNode; className?: string }) {
  return <td className={cx('border-b border-line-soft px-3 py-2 align-top text-sm text-ink-2', className)}>{children}</td>
}

/** The first sentence of a group's comment, as its heading. */
const groupTitle = (note: string, i: number) => (note ? note.split(/[.:;]/)[0]?.trim() || `Group ${i + 1}` : `Group ${i + 1}`)

export function ColorPage() {
  return (
    <div className="flex flex-col gap-8">
      <p className="max-w-3xl text-base text-ink-2">
        Colors are named by job, not by hue. Use them as Tailwind classes (<code className="font-mono text-sm">bg-surface</code>, <code className="font-mono text-sm">text-muted</code>,{' '}
        <code className="font-mono text-sm">ring-accent/40</code>) or as <code className="font-mono text-sm">var(--color-…)</code> in CSS. Each group below is the comment written above it in{' '}
        <code className="font-mono text-sm">tokens.css</code> of drawingbook-react; the dark value is the one the dark theme sets.
      </p>
      {TOKENS.colors.map((group, i) => {
        const title = groupTitle(group.note, i)
        return (
          <section key={i} className="flex flex-col gap-3">
            <H2 id={`colors-${i}`}>{title}</H2>
            {group.note && <p className="max-w-3xl text-sm text-muted">{group.note}</p>}
            <div className="overflow-x-auto rounded-control bg-surface ring-1 ring-line">
              {/* Fixed column widths, so the columns line up from one group's table to the next. The minimum width fits the
                  longest token name (--color-accent-soft-active) and value (rgb(255 255 255 / 0.08)). */}
              <table className="w-full min-w-[960px] table-fixed border-collapse">
                <colgroup><col className="w-[26%]" /><col className="w-[22%]" /><col className="w-[26%]" /><col className="w-[26%]" /></colgroup>
                <thead className="bg-panel"><tr><Th>Token</Th><Th>Class</Th><Th>Light</Th><Th>Dark</Th></tr></thead>
                <tbody>
                  {group.tokens.map((t) => {
                    const v = themeValues(t)
                    const name = t.name.replace('--color-', '')
                    return (
                      <tr key={t.name}>
                        <Td><code className="font-mono text-ink">{t.name}</code></Td>
                        <Td><code className="font-mono text-subtle">bg-{name}</code></Td>
                        <Td><ColorCode value={v.light} /></Td>
                        <Td><ColorCode value={v.dark} /></Td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )
      })}
    </div>
  )
}

export function TypographyPage() {
  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-3">
        <H2 id="type-scale">Type scale</H2>
        <p className="max-w-3xl text-sm text-muted">Use the class, never a pixel size. Nothing is smaller than 12px.</p>
        <div className="flex flex-col divide-y divide-line-soft rounded-control bg-surface px-5 ring-1 ring-line">
          {TOKENS.text.map((t) => (
            <div key={t.name} className="flex flex-wrap items-baseline gap-x-6 gap-y-1 py-4">
              <span className="w-40 flex-none font-mono text-xs text-subtle">{t.name.replace('--', '')} · {t.value}</span>
              <span className="text-ink" style={{ fontSize: `var(${t.name})`, lineHeight: `var(${t.name}--line-height)` }}>Shipped 37 orders this week</span>
            </div>
          ))}
        </div>
      </section>
      <section className="flex flex-col gap-3">
        <H2 id="families">Families and weights</H2>
        <div className="grid gap-4 md:grid-cols-2">
          {TOKENS.font.map((t) => (
            <div key={t.name} className="flex flex-col gap-2 rounded-control bg-surface p-5 ring-1 ring-line">
              <code className="font-mono text-xs text-subtle">{t.name}: {t.value}</code>
              <span className="text-2xl text-ink" style={{ fontFamily: `var(${t.name})` }}>The quick brown fox 0123456789</span>
              <span className="flex gap-4 text-sm text-ink-2" style={{ fontFamily: `var(${t.name})` }}>
                <span className="font-normal">Regular 400</span><span className="font-medium">Medium 500</span><span className="font-semibold">Semibold 600</span>
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

export function ShapePage() {
  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-3">
        <H2 id="corners">Corners</H2>
        <p className="max-w-3xl text-sm text-muted">Chip for badges and checkboxes, control for inputs and dialogs, item for buttons and menu rows, float for cards. Pills use rounded-full.</p>
        <div className="flex flex-wrap gap-6 rounded-control bg-surface p-5 ring-1 ring-line">
          {TOKENS.radius.map((t) => (
            <div key={t.name} className="flex flex-col items-center gap-2">
              <span className="size-20 border-2 border-accent bg-accent-soft" style={{ borderRadius: `var(${t.name})` }} aria-hidden />
              <code className="font-mono text-xs text-subtle">rounded-{t.name.replace('--radius-', '')} · {t.value}</code>
            </div>
          ))}
        </div>
      </section>
      <section className="flex flex-col gap-3">
        <H2 id="elevation">Elevation</H2>
        <p className="max-w-3xl text-sm text-muted">Cards use shadow-card and no border line, menus shadow-menu, dialogs shadow-dialog. In the dark theme shadows turn into a faint light edge.</p>
        <div className="grid grid-cols-2 gap-6 rounded-control bg-canvas p-6 ring-1 ring-line sm:grid-cols-3 lg:grid-cols-4">
          {TOKENS.shadow.map((t) => (
            <div key={t.name} className="flex h-24 flex-col justify-end rounded-control bg-surface p-3" style={{ boxShadow: `var(${t.name})` }}>
              <code className="font-mono text-xs text-subtle">shadow-{t.name.replace('--shadow-', '')}</code>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

const MOTION = [
  { cls: 'pop-in', use: 'Menus and lists opening' },
  { cls: 'fade-in', use: 'Content appearing' },
  { cls: 'dialog-in', use: 'Dialogs opening' },
  { cls: 'page-in', use: 'A page after navigation' },
  { cls: 'card-enter', use: 'Cards on first load' },
  { cls: 'row-in', use: 'Table rows, one after another' },
  { cls: 'step-in-next', use: 'A stepper moving forward' },
  { cls: 'step-in-prev', use: 'A stepper moving back' },
  { cls: 'nudge-down', use: 'Pointing at something below' },
  { cls: 'shake', use: 'A value that was refused' },
] as const

export function MotionPage() {
  const [run, setRun] = useState(0)
  return (
    <section className="flex flex-col gap-3">
      <H2 id="classes">Animation classes</H2>
      <p className="max-w-3xl text-sm text-muted">Defined in the base styles of drawingbook-react. All of them stop under reduced motion.</p>
      <div><Button size="sm" onClick={() => setRun((n) => n + 1)}>Play again</Button></div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(12rem,1fr))] gap-3">
        {MOTION.map((m) => (
          <div key={`${m.cls}-${run}`} className={cx('flex flex-col gap-1 rounded-control bg-surface p-3 ring-1 ring-line', m.cls)}>
            <code className="font-mono text-xs text-accent">.{m.cls}</code>
            <span className="text-sm text-muted">{m.use}</span>
          </div>
        ))}
      </div>
    </section>
  )
}

const ADDING = `// 1. The component in drawingbook-react: src/components, exported from src/index.ts, with a doc section in docs/
// 2. An example in drawingbook-demo: src/examples/<family>.tsx
export function Ratings() {
  const [value, setValue] = useState(3)
  return <Rating value={value} onChange={setValue} />
}

// 3. A page in drawingbook-demo: src/site/registry.ts, under Components
{
  kind: 'component',
  slug: 'rating',
  name: 'Rating',
  description: 'One line on what it is for.',
  examples: [{ ref: 'inputs:Ratings', title: 'Rating' }],
  api: [ui('Rating')],
  usage: [doc('controls', 'Rating')],          // a ## section of docs/controls.md
  accessibility: [doc('controls', 'Accessibility')],
}

// 4. Its slug under a heading of COMPONENT_SECTIONS in the same file
{ label: 'Form inputs', slugs: [..., 'rating'] },`

export function ThisSitePage() {
  return (
    <div className="flex max-w-3xl flex-col gap-6 text-base text-ink-2">
      <section className="flex flex-col gap-3">
        <H2 id="sources">Where the content comes from</H2>
        <p>Nothing on this site is written twice. Each part comes from the place it is kept:</p>
        <ul className="flex list-disc flex-col gap-1.5 pl-5">
          <li><strong className="text-ink">Usage and Accessibility</strong> show sections of the design docs of drawingbook-react (<code className="font-mono text-sm">docs/</code>).</li>
          <li><strong className="text-ink">Live demos</strong> are the components of drawingbook-react, rendered with sample data.</li>
          <li><strong className="text-ink">Code</strong> shows each example as it is written in <code className="font-mono text-sm">src/examples</code> of this site, and the props as they are declared in the component file.</li>
          <li><strong className="text-ink">Style</strong> lists the tokens the classes of the component use, with their light and dark values from <code className="font-mono text-sm">tokens.css</code>.</li>
          <li>The <Link to={pagePath('components', 'side-menu')} className="text-accent underline underline-offset-2">navigation</Link> pages show AppShell in a frame, with a sample brand, person and pages.</li>
          <li>The sources and docs come from <code className="font-mono text-sm">drawingbook-react/meta.json</code>, which the package build writes.</li>
        </ul>
      </section>
      <section className="flex flex-col gap-3">
        <H2 id="adding">Adding a component</H2>
        <p>Write an example, then list the page in the registry. A test fails when a page names a doc section, example or component that does not exist.</p>
        <CodeBlock code={ADDING} language="tsx" />
      </section>
    </div>
  )
}
