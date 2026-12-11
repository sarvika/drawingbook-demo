import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import {
  Activity, AppWindow, BarChart3, Bell, BookOpen, Bot, Calendar, ChartColumn, CircleDashed, Compass, Filter, Info, KeyRound, Keyboard, LayoutDashboard, LayoutGrid, LayoutTemplate, ListChecks, ListOrdered,
  MessageSquareText, MessagesSquare, MousePointerClick, Palette, PanelRight, PanelsTopLeft, Puzzle, Search, Square, SunMoon, Table2, Tags, TextCursorInput, Type, Workflow, type LucideIcon,
} from 'lucide-react'
import { CornerSwitch } from './CornerSwitch'
import { AppShell, TextAnchor, TextLink, ThemeSwitch, type NavItem, type NavSection } from '@sarvika/drawingbook'
import { GROUPS, pagePath, type Group, type Page } from './registry'
import { LIBRARY } from './meta'
import { GitHubLink, REPO_URL } from './GitHubLink'

/** The icon of each page of the side menu that is not under a heading, and of each heading, by slug or label. */
const ICONS: Readonly<Record<string, LucideIcon>> = {
  about: Info,
  'this-site': BookOpen,
  color: Palette,
  typography: Type,
  'shape-and-elevation': Square,
  motion: Activity,
  themes: SunMoon,
  grid: LayoutGrid,
  'page-layout': LayoutTemplate,
  states: CircleDashed,
  filtering: Filter,
  keyboard: Keyboard,
  dashboard: LayoutDashboard,
  conversation: MessagesSquare,
  'data-visualization': BarChart3,
  'ag-ui': Bot,
  catalog: Puzzle,
  activities: ListChecks,
  'custom-layout': PanelRight,
  'The frame': AppWindow,
  Navigation: Compass,
  'Account, search and keys': KeyRound,
  Actions: MousePointerClick,
  'Form inputs': TextCursorInput,
  'Feeds and text': MessageSquareText,
  Dates: Calendar,
  Tables: Table2,
  'Search and filter': Search,
  'Numbers and charts': ChartColumn,
  'Labels and people': Tags,
  Feedback: Bell,
  'Dialogs and panels': PanelsTopLeft,
  'Steps and tabs': ListOrdered,
  Layout: LayoutGrid,
}

const pageItem = (group: Group, page: Page, icon?: LucideIcon): NavItem => ({
  to: pagePath(group.id, page.slug),
  label: page.name,
  icon,
  keywords: `${group.label} ${page.description}`,
})

/** The groups of the site as sections of the side menu; a group with headings has a folding item per heading. */
const NAV: readonly NavSection[] = GROUPS.map((group) => {
  const bySlug = new Map(group.pages.map((p) => [p.slug, p]))
  return {
    heading: group.label,
    items: group.sections
      ? group.sections.map((section) => ({
          to: pagePath(group.id, section.slugs[0] ?? ''),
          label: section.label,
          icon: ICONS[section.label] ?? Workflow,
          children: section.slugs.flatMap((slug) => {
            const page = bySlug.get(slug)
            return page ? [pageItem(group, page)] : []
          }),
        }))
      : group.pages.map((page) => pageItem(group, page, ICONS[page.slug] ?? Workflow)),
  }
})

/** The site: AppShell with a header over the side menu, the theme switch and the GitHub link, the page and a footer. */
export default function SiteLayout() {
  const location = useLocation()
  useEffect(() => {
    if (!location.hash) window.scrollTo({ top: 0 })
  }, [location.pathname, location.hash])
  return (
    <AppShell
      brand={{ name: 'Drawing Book', detail: '@sarvika/drawingbook' }}
      sections={NAV}
      path={location.pathname}
      layout="header-side"
      background="plain"
      width="fixed"
      searchPlaceholder="Search components and guides"
      storageKey="drawingbook.site"
      actions={<><CornerSwitch /><ThemeSwitch /><GitHubLink /></>}
    >
      <div className="w-full flex-1">
        <Outlet />
      </div>
      <footer className="flex w-full flex-wrap items-center justify-between gap-4 border-t border-line pt-6 text-sm text-muted">
        <span className="flex flex-col gap-1">
          <span>Built from the sources and docs of <code className="font-mono text-xs">@sarvika/drawingbook</code> {LIBRARY.version}.</span>
          <span>
            Made with <span role="img" aria-label="love">♥</span> by{' '}
            <TextAnchor href="https://www.sarvika.com" target="_blank" rel="noreferrer">Sarvika</TextAnchor>
          </span>
        </span>
        <span className="flex gap-4">
          <TextLink to={pagePath('getting-started', 'about')}>About</TextLink>
          <TextLink to={pagePath('getting-started', 'this-site')}>Using this site</TextLink>
          <TextLink to={pagePath('patterns', 'keyboard')}>Keyboard</TextLink>
          {/* A file, not a page of the router: the anchor loads it */}
          <TextAnchor href={`${import.meta.env.BASE_URL}llms.txt`}>llms.txt</TextAnchor>
          <TextAnchor href={REPO_URL} target="_blank" rel="noreferrer">GitHub</TextAnchor>
        </span>
      </footer>
    </AppShell>
  )
}
