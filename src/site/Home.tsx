import { ArrowRight, Blocks, Bot, Compass, LayoutTemplate, Palette, PanelsTopLeft } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { DocSections } from './parts'
import { GROUPS, pagePath } from './registry'
import { ButtonVariants } from '../examples/actions'
import { Stats } from '../examples/data'
import { ArrowLink, ButtonLink, Card, Column, Grid, PageHeader, SectionHeading } from '@sarvika/drawingbook'

const ICONS: Record<string, LucideIcon> = { 'getting-started': Compass, foundations: Palette, 'app-shell': PanelsTopLeft, components: Blocks, patterns: LayoutTemplate, agents: Bot }

export default function Home() {
  return (
    <div className="flex flex-col gap-14">
      <PageHeader
        title="Drawing Book"
        description="The tokens, components and patterns of @sarvika/drawingbook, shown with live demos, their code and the guidance from the design docs."
        actions={<>
          <ButtonLink to={pagePath('components', 'button')}>Browse components</ButtonLink>
          <ButtonLink to={pagePath('foundations', 'color')} variant="primary">Start with foundations<ArrowRight className="size-4" aria-hidden /></ButtonLink>
        </>}
      />

      <Card bodyClassName="flex flex-col gap-4 p-6 sm:p-8">
        <ButtonVariants />
        <Stats />
      </Card>

      <section className="flex flex-col gap-5">
        <SectionHeading title="What is here" />
        {/* Two cards a row at md, three at lg; the cards of a row are equally tall */}
        <Grid align="stretch">
          {GROUPS.map((g) => {
            const Icon = ICONS[g.id] ?? Blocks
            const first = g.pages[0]
            return (
              <Column key={g.id} span={{ md: 4, lg: 4 }}>
                <Card icon={Icon} title={g.label} note={`${g.pages.length} pages`} bodyClassName="flex flex-1 flex-col gap-3 px-5 pb-5 pt-1" className="flex flex-1 flex-col">
                  <p className="text-sm text-muted">{g.description}</p>
                  <ArrowLink to={first ? pagePath(g.id, first.slug) : '/'} className="mt-auto text-sm">Open {g.label}</ArrowLink>
                </Card>
              </Column>
            )
          })}
        </Grid>
      </section>

      <section className="flex flex-col gap-4" data-page-content>
        <DocSections refs={[{ file: 'README.md', sections: ['Principles'] }]} />
      </section>
    </div>
  )
}
