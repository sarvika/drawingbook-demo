// Sample data for the demos: an app with a brand, a signed-in person, its pages and some records. Nothing is fetched.
import { BarChart3, Contact, Inbox, LayoutDashboard, ListChecks, Package, Settings, ShoppingCart, Undo2, UserRound, Users } from 'lucide-react'
import { PRESET_COLORS, type AccountItem, type AccountUser, type BrandProps, type CommandGroup, type CustomShellBackground, type GoToTarget, type NavSection } from '@sarvika/drawingbook'

export const BRAND: BrandProps = { name: 'Acme', detail: 'Example Co.' }

/** A custom page background: a warm wash from the top right and a teal one from the top left, deeper in the dark theme. */
export const CUSTOM_BACKGROUND: CustomShellBackground = {
  image: 'radial-gradient(ellipse 60% 420px at 100% 0, rgb(251 191 36 / 0.22), transparent 70%), radial-gradient(ellipse 55% 380px at 0 0, rgb(20 184 166 / 0.18), transparent 70%)',
  darkImage: 'radial-gradient(ellipse 60% 420px at 100% 0, rgb(217 119 6 / 0.2), transparent 70%), radial-gradient(ellipse 55% 380px at 0 0, rgb(13 148 136 / 0.2), transparent 70%)',
}

export const USER: AccountUser = { name: 'Ada Lovelace', email: 'ada.lovelace@example.com', detail: 'Admin · Finance' }

export const ACCOUNT_ITEMS: AccountItem[] = [{ label: 'Profile', icon: UserRound, to: '/profile' }]

/** An app with many pages: the shell shows the side menu with all its sections. */
export const MANY_PAGES: NavSection[] = [
  {
    heading: 'Work',
    items: [
      { to: '/', label: 'Overview', shortLabel: 'Home', icon: LayoutDashboard, end: true },
      { to: '/inbox', label: 'Inbox', icon: Inbox, badge: { count: 4, label: '4 unread messages' } },
      { to: '/tasks', label: 'Tasks', icon: ListChecks },
    ],
  },
  {
    heading: 'Sales',
    items: [
      {
        to: '/orders',
        label: 'Orders',
        icon: ShoppingCart,
        children: [
          { to: '/orders', label: 'All orders', icon: ShoppingCart, end: true },
          { to: '/orders/returns', label: 'Returns', icon: Undo2 },
        ],
      },
      { to: '/customers', label: 'Customers', icon: Contact },
      { to: '/products', label: 'Products', icon: Package },
    ],
  },
  { heading: 'Insights', items: [{ to: '/reports', label: 'Reports', icon: BarChart3 }] },
  {
    heading: 'Workspace',
    items: [
      { to: '/team', label: 'Team', icon: Users },
      { to: '/settings', label: 'Settings', icon: Settings },
    ],
  },
]

/** An app with a few pages: the shell shows the header navigation. */
export const FEW_PAGES: NavSection[] = [
  {
    heading: 'Work',
    items: [
      { to: '/', label: 'Overview', shortLabel: 'Home', icon: LayoutDashboard, end: true },
      { to: '/inbox', label: 'Inbox', icon: Inbox, badge: { count: 4, label: '4 unread messages' } },
      { to: '/orders', label: 'Orders', icon: ShoppingCart },
      { to: '/settings', label: 'Settings', icon: Settings, account: true },
    ],
  },
]

/** An app with six pages in one section, for the header layouts that hold more than a few. */
export const SOME_PAGES: NavSection[] = [
  {
    heading: 'Work',
    items: [
      { to: '/', label: 'Overview', shortLabel: 'Home', icon: LayoutDashboard, end: true },
      { to: '/inbox', label: 'Inbox', icon: Inbox, badge: { count: 4, label: '4 unread messages' } },
      { to: '/orders', label: 'Orders', icon: ShoppingCart },
      { to: '/customers', label: 'Customers', icon: Contact },
      { to: '/products', label: 'Products', icon: Package },
      { to: '/reports', label: 'Reports', icon: BarChart3 },
      { to: '/settings', label: 'Settings', icon: Settings, account: true },
    ],
  },
]

/** G and a letter: the pages the shell's keys open. */
export const GO_TO: Record<string, GoToTarget> = {
  o: { label: 'Overview', to: '/' },
  i: { label: 'Inbox', to: '/inbox' },
  s: { label: 'Orders', to: '/orders' },
  r: { label: 'Reports', to: '/reports' },
}

export const PEOPLE = ['Ada Lovelace', 'Grace Hopper', 'Alan Turing', 'Katherine Johnson', 'Edsger Dijkstra'].map((name, i) => ({
  id: i + 1,
  name,
  email: `${name.toLowerCase().replace(' ', '.')}@example.com`,
}))

export const TEAMS = [
  { id: 1, code: 'WEB', name: 'Website', color: PRESET_COLORS[0] },
  { id: 2, code: 'DATA', name: 'Data platform', color: PRESET_COLORS[3] },
  { id: 3, code: 'OPS', name: 'Operations', color: PRESET_COLORS[6] },
]

/** Records for the command palette, listed once something is typed. */
export const RECORDS: CommandGroup[] = [
  { heading: 'People', searchOnly: true, items: PEOPLE.map((p) => ({ id: `person-${p.id}`, label: p.name, keywords: p.email, hint: 'Open profile', to: `/people/${p.id}` })) },
  { heading: 'Teams', searchOnly: true, items: TEAMS.map((t) => ({ id: `team-${t.id}`, label: t.name, keywords: t.code, to: `/teams/${t.id}` })) },
]
