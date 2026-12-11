import { useState } from 'react'
import { TOKENS } from './themeTokens'
import { Markdown, SiteCode, type LinkResolver } from './markdown'
import { themeValues } from './themeTokens'
import { Button, Card, Column, Grid, SectionHeading, Stack, Table, Td, Tr, cx } from '@sarvika/drawingbook'
import { ColorCode } from './ColorCode'
import { CircleCheck, Package } from 'lucide-react'
import { ADDING, ADDING_NOTE, COLOR_INTRO, CORNERS_NOTE, ELEVATION_NOTE, ICON_COLORS, ICON_COLORS_NOTE, ICON_SIZES, ICON_SIZES_NOTE, ICON_STROKES, ICON_STROKES_NOTE, MOTION, MOTION_NOTE, SOURCES, TYPE_SCALE_NOTE, groupTitle } from './articleText'

/** The foundation pages and other pages with a body of their own (see articleBodies.ts). */

export function ColorPage() {
  return (
    <div className="flex flex-col gap-8">
      <Markdown source={COLOR_INTRO} />
      {TOKENS.colors.map((group, i) => {
        const title = groupTitle(group.note, i)
        return (
          <section key={i} className="flex flex-col gap-3">
            <SectionHeading id={`colors-${i}`} title={title} />
            {group.note && <p className="text-sm text-muted">{group.note}</p>}
            {/* Fixed column widths, so the columns line up from one group's table to the next. The minimum width fits the
                longest token name (--color-accent-soft-active) and value (rgb(255 255 255 / 0.08)). */}
            <Card flush>
              <Table fixed highlight={false} minWidth={960} columns={[{ label: 'Token', className: 'w-[26%]' }, { label: 'Class', className: 'w-[22%]' }, { label: 'Light', className: 'w-[26%]' }, { label: 'Dark', className: 'w-[26%]' }]}>
                {group.tokens.map((t) => {
                  const v = themeValues(t)
                  const name = t.name.replace('--color-', '')
                  return (
                    <Tr key={t.name}>
                      <Td className="text-sm"><code className="font-mono text-ink">{t.name}</code></Td>
                      <Td className="text-sm"><code className="font-mono text-subtle">bg-{name}</code></Td>
                      <Td><ColorCode value={v.light} /></Td>
                      <Td><ColorCode value={v.dark} /></Td>
                    </Tr>
                  )
                })}
              </Table>
            </Card>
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
        <SectionHeading id="type-scale" title="Type scale" />
        <p className="text-sm text-muted">{TYPE_SCALE_NOTE}</p>
        <Card bodyClassName="flex flex-col divide-y divide-line-soft px-5">
          {TOKENS.text.map((t) => (
            <div key={t.name} className="flex flex-wrap items-baseline gap-x-6 gap-y-1 py-4">
              <span className="w-40 flex-none font-mono text-xs text-subtle">{t.name.replace('--', '')} · {t.value}</span>
              <span className="text-ink" style={{ fontSize: `var(${t.name})`, lineHeight: `var(${t.name}--line-height)` }}>Shipped 37 orders this week</span>
            </div>
          ))}
        </Card>
      </section>
      <section className="flex flex-col gap-3">
        <SectionHeading id="families" title="Families and weights" />
        <Grid align="stretch">
          {TOKENS.font.map((t) => (
            <Column key={t.name} span={{ md: 4, lg: 6 }}>
              <Card className="flex-1" bodyClassName="flex flex-col gap-2 p-5">
                <code className="font-mono text-xs text-subtle">{t.name}: {t.value}</code>
                <span className="text-2xl text-ink" style={{ fontFamily: `var(${t.name})` }}>The quick brown fox 0123456789</span>
                <span className="flex gap-4 text-sm text-ink-2" style={{ fontFamily: `var(${t.name})` }}>
                  <span className="font-normal">Regular 400</span><span className="font-medium">Medium 500</span><span className="font-semibold">Semibold 600</span>
                </span>
              </Card>
            </Column>
          ))}
        </Grid>
      </section>
    </div>
  )
}

export function ShapePage() {
  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-3">
        <SectionHeading id="corners" title="Corners" />
        <p className="text-sm text-muted">{CORNERS_NOTE}</p>
        <Card bodyClassName="flex flex-wrap gap-6 p-5">
          {TOKENS.radius.map((t) => (
            <div key={t.name} className="flex flex-col items-center gap-2">
              <span className="size-20 border-2 border-accent bg-accent-soft" style={{ borderRadius: `var(${t.name})` }} aria-hidden />
              <code className="font-mono text-xs text-subtle">rounded-{t.name.replace('--radius-', '')} · {t.value}</code>
            </div>
          ))}
        </Card>
      </section>
      <section className="flex flex-col gap-3">
        <SectionHeading id="elevation" title="Elevation" />
        <p className="text-sm text-muted">{ELEVATION_NOTE}</p>
        <div className="rounded-control bg-canvas p-6 ring-1 ring-line">
          {/* Two a row at sm, four at md and lg. The wide gutter leaves room for the shadows. */}
          <Grid mode="wide">
            {TOKENS.shadow.map((t) => (
              <Column key={t.name} span={{ sm: 2, md: 2, lg: 3 }}>
                <div className="flex h-24 flex-col justify-end rounded-control bg-surface p-3" style={{ boxShadow: `var(${t.name})` }}>
                  <code className="font-mono text-xs text-subtle">shadow-{t.name.replace('--shadow-', '')}</code>
                </div>
              </Column>
            ))}
          </Grid>
        </div>
      </section>
    </div>
  )
}

export function IconsPage() {
  return (
    <Stack gap={8}>
      <Stack as="section">
        <SectionHeading id="sizes" title="Sizes" />
        <p className="text-sm text-muted">{ICON_SIZES_NOTE}</p>
        <Card>
          <Stack direction="row" gap={8} align="start" wrap>
            {ICON_SIZES.map((s) => (
              <Stack key={s.cls} gap={2} align="start">
                {/* A 24px box, so the labels under icons of every size start on one line. */}
                <span className="flex h-6 items-center"><Package className={cx(s.cls, 'text-ink-2')} aria-hidden /></span>
                <code className="font-mono text-xs text-ink">{s.cls} · {s.px}px</code>
                <span className="w-36 text-xs text-muted">{s.use}</span>
              </Stack>
            ))}
          </Stack>
        </Card>
      </Stack>
      <Stack as="section">
        <SectionHeading id="stroke" title="Stroke width" />
        <p className="text-sm text-muted">{ICON_STROKES_NOTE}</p>
        <Card>
          <Stack direction="row" gap={8} align="start" wrap>
            {ICON_STROKES.map((s) => (
              <Stack key={s.width} gap={2} align="start">
                <Package className="size-6 text-ink-2" strokeWidth={s.width} aria-hidden />
                <code className="font-mono text-xs text-ink">strokeWidth={'{'}{s.width}{'}'}</code>
                <span className="w-44 text-xs text-muted">{s.use}</span>
              </Stack>
            ))}
          </Stack>
        </Card>
      </Stack>
      <Stack as="section">
        <SectionHeading id="color" title="Color" />
        <p className="text-sm text-muted">{ICON_COLORS_NOTE}</p>
        <Card>
          <Stack direction="row" gap={8} align="start" wrap>
            {ICON_COLORS.map((c) => (
              <Stack key={c.cls} gap={2} align="start">
                <CircleCheck className={cx('size-5', c.cls)} aria-hidden />
                <code className="font-mono text-xs text-ink">{c.cls}</code>
                <span className="w-36 text-xs text-muted">{c.use}</span>
              </Stack>
            ))}
          </Stack>
        </Card>
      </Stack>
    </Stack>
  )
}

export function MotionPage() {
  const [run, setRun] = useState(0)
  return (
    <section className="flex flex-col gap-3">
      <SectionHeading id="classes" title="Animation classes" />
      <p className="text-sm text-muted">{MOTION_NOTE}</p>
      <div><Button size="sm" onClick={() => setRun((n) => n + 1)}>Play again</Button></div>
      {/* Two a row at sm, four at md and lg */}
      <Grid align="stretch">
        {MOTION.map((m) => (
          <Column key={m.cls} span={{ sm: 2, md: 2, lg: 3 }}>
            <div key={run} className={cx('flex flex-1 flex-col gap-1 rounded-control bg-surface p-3 ring-1 ring-line', m.cls)}>
              <code className="font-mono text-xs text-accent">.{m.cls}</code>
              <span className="text-sm text-muted">{m.use}</span>
            </div>
          </Column>
        ))}
      </Grid>
    </section>
  )
}

/** Root paths are pages of the site; other links open outside. */
const sitePath: LinkResolver = (href) => (href.startsWith('/') ? { to: href } : { href })

export function ThisSitePage() {
  return (
    <div className="flex flex-col gap-6 text-base text-ink-2">
      <section className="flex flex-col gap-3">
        <SectionHeading id="sources" title="Where the content comes from" />
        <Markdown source={SOURCES} resolve={sitePath} />
      </section>
      <section className="flex flex-col gap-3">
        <SectionHeading id="adding" title="Adding a component" />
        <p>{ADDING_NOTE}</p>
        <SiteCode language="tsx">{ADDING}</SiteCode>
      </section>
    </div>
  )
}
