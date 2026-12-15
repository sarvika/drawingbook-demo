import { useState } from 'react'
import { Boxes, Search } from 'lucide-react'
import { AccountMenu, Brand, Button, CommandPalette, IconButton, IconMark, Kbd, RailTip, SearchButton, ShortcutsDialog, Stack, Surface, Text, navPages, setShortcutsOpen, useCommandSearch, type CommandGroup } from '@sarvika/drawingbook'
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

export function SignIn() {
  return <ShellFrame title="Sign-in page" content="sign-in" height={600} />
}

export function SignInPhone() {
  return <ShellFrame title="Sign-in page at phone width" content="sign-in" width={390} height={700} />
}

export function SplitSignIn() {
  return <ShellFrame title="Sign-in beside a panel" content="split" height={600} />
}

export function SplitSignInPhone() {
  return <ShellFrame title="Sign-in beside a panel, at phone width" content="split" width={390} height={700} />
}

export function SignUp() {
  return <ShellFrame title="Sign-up page with a grid" content="sign-up" height={660} />
}

export function BareSignIn() {
  return <ShellFrame title="Sign-in page without the top and bottom rows" content="sign-in" bare height={600} />
}

export function BareNotFound() {
  return <ShellFrame title="Page not found without the top and bottom rows" content="not-found" bare height={600} />
}

export function BareOnboarding() {
  return <ShellFrame title="Onboarding without the top and bottom rows" content="onboarding" bare height={600} />
}

export function SignInDots() {
  return <ShellFrame title="Sign-in page on the dots background" content="sign-in" background="dots" height={600} />
}

export function FramelessLayout() {
  return <ShellFrame title="Frameless layout" layout="frameless" pages="many" page="/reports" content="article" pageWidth="narrow" />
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

export function CustomBackground() {
  return <ShellFrame title="Custom background" layout="side" pages="many" page="/reports" background="custom" />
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
    <Stack direction="row" wrap gap={8}>
      <Brand {...BRAND} />
      <Brand {...BRAND} text="lg" />
      <Brand {...BRAND} text="never" />
      <Brand name="Acme" logo={<IconMark icon={Boxes} size={32} variant="solid" shape="square" />} />
    </Stack>
  )
}

const pages = navPages(MANY_PAGES.flatMap((s) => s.items)).map((i) => ({ id: i.to, label: i.label, icon: i.icon, to: i.to }))

export function Palette() {
  const [open, setOpen] = useState(false)
  return (
    <Stack direction="row" wrap gap={4}>
      <SearchButton layout="full" onClick={() => setOpen(true)} />
      <SearchButton layout="icon" onClick={() => setOpen(true)} />
      <SearchButton layout="responsive" onClick={() => setOpen(true)} />
      <Stack direction="row" gap={1}><Text size="sm" tone="muted">or press</Text><Kbd>⌘</Kbd><Kbd>K</Kbd></Stack>
      <CommandPalette open={open} onOpenChange={setOpen} groups={[{ heading: 'Pages', items: pages }, ...RECORDS]} placeholder="Search pages, people and teams…" />
    </Stack>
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
    <Stack direction="row" justify="end">
      <AccountMenu user={USER} items={ACCOUNT_ITEMS} placement="bar" signOut={() => {}} />
    </Stack>
  )
}

export function AccountPlacements() {
  return (
    <Stack direction="row" wrap align="end" gap={8}>
      <Surface width={240} padding={2}>
        <AccountMenu user={USER} items={ACCOUNT_ITEMS} placement="sidebar" signOut={() => {}} />
      </Surface>
      <Surface padding={2}>
        <AccountMenu user={USER} items={ACCOUNT_ITEMS} placement="sidebar" narrow signOut={() => {}} />
      </Surface>
      <AccountMenu user={{ name: 'Grace Hopper', email: 'grace@example.com' }} placement="bar" />
    </Stack>
  )
}

export function MenuTooltip() {
  return (
    <RailTip label="Search" hint="⌘K" enabled>
      <IconButton label="Search" variant="secondary" icon={Search} />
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
