import { useState } from 'react'
import { Boxes, Search } from 'lucide-react'
import { AccountMenu, Brand, Button, CommandPalette, IconButton, Kbd, RailTip, SearchButton, ShortcutsDialog, navPages, setShortcutsOpen, useCommandSearch, type CommandGroup } from '@sarvika/drawingbook'
import ShellFrame from '../site/ShellFrame'
import { ACCOUNT_ITEMS, BRAND, MANY_PAGES, RECORDS, USER } from '../sample'

export function SideMenu() {
  return <ShellFrame title="Side menu" layout="side" pages="many" page="/reports" />
}

export function CollapsedMenu() {
  return <ShellFrame title="Collapsed side menu" layout="side" pages="many" page="/reports" collapsed />
}

export function DockedMenu() {
  return <ShellFrame title="Docked side menu" layout="side-docked" pages="many" page="/orders/returns" />
}

export function HeaderNavigation() {
  return <ShellFrame title="Header navigation" layout="header" pages="few" page="/inbox" height={420} />
}

export function FullHeader() {
  return <ShellFrame title="Full-width header" layout="header-full" pages="some" page="/orders" height={420} />
}

export function HeaderWithSidebar() {
  return <ShellFrame title="Header with a side menu" layout="header-side" pages="many" page="/customers" />
}

export function HeaderWithSearch() {
  return <ShellFrame title="Header with search" layout="header-search" pages="some" page="/orders" height={460} />
}

export function GlowBackground() {
  return <ShellFrame title="Glow background" layout="side" pages="many" page="/reports" />
}

export function PlainBackground() {
  return <ShellFrame title="Plain background" layout="side" pages="many" page="/reports" background="plain" />
}

export function WashBackground() {
  return <ShellFrame title="Wash background" layout="side" pages="many" page="/reports" background="wash" />
}

export function DotsBackground() {
  return <ShellFrame title="Dots background" layout="side" pages="many" page="/reports" background="dots" />
}

export function GridBackground() {
  return <ShellFrame title="Grid background" layout="side" pages="many" page="/reports" background="grid" />
}

export function FluidWidth() {
  return <ShellFrame title="Fluid page width" layout="side" pages="many" page="/reports" content="article" pageWidth="fluid" desktopWidth={1920} />
}

export function FixedWidth() {
  return <ShellFrame title="Fixed page width" layout="side" pages="many" page="/reports" content="article" pageWidth="fixed" desktopWidth={1920} />
}

export function NarrowWidth() {
  return <ShellFrame title="Narrow page width" layout="side" pages="many" page="/reports" content="article" pageWidth="narrow" desktopWidth={1920} />
}

export function PhoneMenu() {
  return <ShellFrame title="Phone width" layout="side" pages="many" page="/reports" width={390} height={700} />
}

export function PhoneHeader() {
  return <ShellFrame title="Phone width, header with a side menu" layout="header-side" pages="many" page="/customers" width={390} height={600} />
}

export function BrandMark() {
  return (
    <div className="flex flex-wrap items-center gap-8">
      <Brand {...BRAND} />
      <Brand {...BRAND} text="lg" />
      <Brand {...BRAND} text="never" />
      <Brand name="Acme" logo={<span className="grid size-8 place-items-center rounded-control bg-accent text-on-primary"><Boxes className="size-4" aria-hidden /></span>} />
    </div>
  )
}

const pages = navPages(MANY_PAGES.flatMap((s) => s.items)).map((i) => ({ id: i.to, label: i.label, icon: i.icon, to: i.to }))

export function Palette() {
  const [open, setOpen] = useState(false)
  return (
    <div className="flex flex-wrap items-center gap-4">
      <SearchButton layout="full" onClick={() => setOpen(true)} />
      <SearchButton layout="icon" onClick={() => setOpen(true)} />
      <SearchButton layout="responsive" onClick={() => setOpen(true)} />
      <span className="flex items-center gap-1 text-sm text-muted">or press <Kbd>⌘</Kbd><Kbd>K</Kbd></span>
      <CommandPalette open={open} onOpenChange={setOpen} groups={[{ heading: 'Pages', items: pages }, ...RECORDS]} placeholder="Search pages, people and teams…" />
    </div>
  )
}

// A stand-in for a server: 2,000 orders, searched after a short wait
const ORDERS = Array.from({ length: 2000 }, (_, i) => ({ id: String(10001 + i), amount: ((i * 7919) % 90000) / 100 + 10 }))
async function searchOrders(text: string, signal: AbortSignal): Promise<CommandGroup[]> {
  await new Promise((resolve) => setTimeout(resolve, 600))
  if (signal.aborted) return []
  const matches = ORDERS.filter((o) => o.id.includes(text)).slice(0, 8)
  return [{ heading: 'Orders', items: matches.map((o) => ({ id: o.id, label: `Order ${o.id}`, hint: `$${o.amount.toFixed(2)}`, to: `/orders/${o.id}` })) }]
}

export function LoadedPalette() {
  const [open, setOpen] = useState(false)
  const search = useCommandSearch(searchOrders)
  return (
    <>
      <Button onClick={() => setOpen(true)}>Search orders</Button>
      <CommandPalette
        open={open}
        onOpenChange={setOpen}
        groups={[{ heading: 'Pages', items: pages }, ...search.groups]}
        onSearchChange={search.onSearchChange}
        loading={search.loading}
        placeholder="Search pages, or an order number such as 1042…"
        hotkey={false}
      />
    </>
  )
}

export function Account() {
  return (
    <div className="flex justify-end">
      <AccountMenu user={USER} items={ACCOUNT_ITEMS} placement="bar" signOut={() => {}} />
    </div>
  )
}

export function AccountPlacements() {
  return (
    <div className="flex flex-wrap items-end gap-8">
      <div className="w-60 rounded-float bg-surface p-2 shadow-card">
        <AccountMenu user={USER} items={ACCOUNT_ITEMS} placement="sidebar" signOut={() => {}} />
      </div>
      <div className="rounded-float bg-surface p-2 shadow-card">
        <AccountMenu user={USER} items={ACCOUNT_ITEMS} placement="sidebar" narrow signOut={() => {}} />
      </div>
      <AccountMenu user={{ name: 'Grace Hopper', email: 'grace@example.com' }} placement="bar" />
    </div>
  )
}

export function MenuTooltip() {
  return (
    <RailTip label="Search" hint="⌘K" enabled>
      <IconButton label="Search" variant="secondary"><Search className="size-4" aria-hidden /></IconButton>
    </RailTip>
  )
}

export function Shortcuts() {
  return (
    <>
      <Button onClick={() => setShortcutsOpen(true)}>Show keyboard shortcuts</Button>
      <ShortcutsDialog />
    </>
  )
}
