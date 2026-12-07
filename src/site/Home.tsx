import { Link } from 'react-router'
import { ArrowRight, Blocks, Bot, Compass, LayoutTemplate, Palette, PanelsTopLeft } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { DocSections } from './parts'
import { GROUPS, pagePath } from './registry'
import { ButtonVariants } from '../examples/actions'
import { Stats } from '../examples/data'
import { ButtonLink } from 'drawingbook-react'

const ICONS: Record<string, LucideIcon> = { 'getting-started': Compass, foundations: Palette, 'app-shell': PanelsTopLeft, components: Blocks, patterns: LayoutTemplate, agents: Bot }

export default function Home() {
  return (
    <div className="flex flex-col gap-14">
      <section className="flex flex-col gap-6 pt-6">
        <h1 className="max-w-3xl text-display font-semibold tracking-tight text-ink">Drawing Book</h1>
        <p className="max-w-2xl text-lg text-muted">
          The tokens, components and patterns of drawingbook-react, shown with live demos, their code and the guidance from the design docs.
        </p>
        <div className="flex flex-wrap gap-3">
          <ButtonLink to={pagePath('foundations', 'color')} variant="primary" size="lg">Start with foundations<ArrowRight className="size-4" aria-hidden /></ButtonLink>
          <ButtonLink to={pagePath('components', 'button')} size="lg">Browse components</ButtonLink>
        </div>
      </section>

      <section className="flex flex-col gap-4 rounded-float bg-surface p-6 shadow-card sm:p-8" aria-label="A sample of the components">
        <ButtonVariants />
        <Stats />
      </section>

      <section className="flex flex-col gap-5">
        <h2 className="text-2xl font-semibold text-ink">What is here</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {GROUPS.map((g) => {
            const Icon = ICONS[g.id] ?? Blocks
            const first = g.pages[0]
            return (
              <Link key={g.id} to={first ? pagePath(g.id, first.slug) : '/'} className="lift group flex flex-col gap-3 rounded-float bg-surface p-5 no-underline shadow-card">
                <span className="grid size-10 place-items-center rounded-item bg-accent-soft text-accent"><Icon className="size-5" aria-hidden /></span>
                <span className="flex items-center justify-between text-lg font-semibold text-ink">{g.label}<ArrowRight className="size-4 text-subtle transition-transform group-hover:translate-x-0.5" aria-hidden /></span>
                <span className="text-sm text-muted">{g.description}</span>
                <span className="mt-auto text-xs text-subtle">{g.pages.length} pages</span>
              </Link>
            )
          })}
        </div>
      </section>

      <section className="flex flex-col gap-4" data-page-content>
        <DocSections refs={[{ file: 'README.md', sections: ['Principles'] }]} />
      </section>
    </div>
  )
}
