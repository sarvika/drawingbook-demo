import { Badge, Button, Card, Heading, IconButton, Stack, Text } from '@sarvika/drawingbook'
import { Check, Clock, Download, Ellipsis, Package, Trash2 } from 'lucide-react'

export function ColorTokens() {
  return (
    <div className="flex max-w-md flex-col gap-3 rounded-float bg-surface p-5 shadow-card">
      <div className="flex items-center justify-between">
        <span className="text-base font-semibold text-ink">Order 1042</span>
        <Badge tone="amber">Due soon</Badge>
      </div>
      <p className="text-sm text-muted">Placed by the Website team. Payment of $1,240 is due on Friday.</p>
      <p className="rounded-control bg-warn-soft px-3 py-2 text-sm text-ink-2 ring-1 ring-warn-line">Send a reminder before the due date.</p>
      <div className="flex gap-2">
        <Button variant="primary">Send reminder</Button>
        <Button>Open order</Button>
      </div>
    </div>
  )
}

export function TypeScale() {
  return (
    <Stack gap={1}>
      <Text size="xs" weight="medium" tone="subtle">Orders</Text>
      <Heading level={3} size="2xl">Order 1042</Heading>
      <Text as="p" tone="ink-2">Twelve items for the Website team, shipped in two parcels.</Text>
      <Text as="p" size="sm" tone="muted">Placed on March 3 · <Text mono>INV-1042</Text></Text>
      <Text size="3xl" weight="semibold" tone="ink" tabular>$1,240.00</Text>
    </Stack>
  )
}

export function TextTones() {
  return (
    <Stack gap={2}>
      <Text tone="ink">ink: titles and figures</Text>
      <Text tone="ink-2">ink-2: body text</Text>
      <Text tone="muted">muted: supporting text</Text>
      <Text tone="subtle">subtle: notes and labels</Text>
      <Text tone="faint">faint: placeholders and empty values</Text>
      <Stack direction="row" gap={4}>
        <Text tone="accent">accent</Text>
        <Text tone="ok">ok</Text>
        <Text tone="warn">warn</Text>
        <Text tone="bad">bad</Text>
      </Stack>
    </Stack>
  )
}

export function Headings() {
  return (
    <Stack gap={4}>
      <Heading level={1}>Orders</Heading>
      <Stack gap={1}>
        <Heading level={2}>Order 1042</Heading>
        <Text size="sm" tone="muted">Level 2: a card or section title, 14px</Text>
      </Stack>
      <Stack gap={1}>
        <Heading level={3}>Items</Heading>
        <Text size="sm" tone="muted">Level 3: a group inside a card, 13px</Text>
      </Stack>
      <Stack gap={1}>
        <Heading level={2} size="lg">Revenue by region</Heading>
        <Text size="sm" tone="muted">Level 2 at 16px: size changes the look, not the outline</Text>
      </Stack>
      <Stack direction="row" gap={3}>
        <Stack grow><Text truncate>Northwind Traders, Website team, order of twelve desks and four chairs for the new office</Text></Stack>
        <Text size="sm" tone="subtle">truncate</Text>
      </Stack>
    </Stack>
  )
}

export function Elevation() {
  return (
    <div className="flex flex-wrap items-start gap-6 bg-canvas p-4">
      <div className="w-44 rounded-float bg-surface p-4 text-sm text-ink-2 shadow-card">Card: rounded-float, shadow-card</div>
      <div className="w-44 rounded-control bg-surface p-3 text-sm text-ink-2 shadow-menu">Menu: rounded-control, shadow-menu</div>
      <div className="w-44 rounded-control bg-surface p-4 text-sm text-ink-2 shadow-dialog">Dialog: rounded-control, shadow-dialog</div>
      <span className="rounded-chip bg-tonal px-2 py-0.5 text-xs text-ink-2">Chip: rounded-chip</span>
    </div>
  )
}

export function IconUse() {
  return (
    <Card className="max-w-lg">
      <Stack gap={4}>
        <Stack direction="row" justify="between">
          <Stack direction="row">
            <Package className="size-4 text-subtle" strokeWidth={1.9} aria-hidden />
            <Heading level={2}>Order 1042</Heading>
            <Badge tone="green" icon={Check}>Paid</Badge>
          </Stack>
          <Stack direction="row" gap={1}>
            <IconButton label="Delete order"><Trash2 className="size-4" /></IconButton>
            <IconButton label="More actions"><Ellipsis className="size-4" /></IconButton>
          </Stack>
        </Stack>
        <Stack direction="row" gap={1.5}>
          <Clock className="size-3.5 text-subtle" aria-hidden />
          <Text size="sm" tone="muted">Ships on Friday</Text>
        </Stack>
        <Stack direction="row">
          <Button><Download className="size-4" aria-hidden />Invoice</Button>
          <Button><Download className="size-4" aria-hidden />Export</Button>
        </Stack>
      </Stack>
    </Card>
  )
}
