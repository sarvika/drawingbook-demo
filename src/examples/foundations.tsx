import { Badge, Button, Card, IconButton, Stack } from '@sarvika/drawingbook'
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
    <div className="flex max-w-lg flex-col gap-1">
      <span className="text-xs font-medium text-subtle">Orders</span>
      <h3 className="text-2xl font-semibold text-ink">Order 1042</h3>
      <p className="text-base text-ink-2">Twelve items for the Website team, shipped in two parcels.</p>
      <p className="text-sm text-muted">Placed on March 3 · <span className="font-mono">INV-1042</span></p>
      <span className="pt-2 text-3xl font-semibold tabular-nums text-ink">$1,240.00</span>
    </div>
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
            <span className="text-base font-semibold text-ink">Order 1042</span>
            <Badge tone="green" icon={Check}>Paid</Badge>
          </Stack>
          <Stack direction="row" gap={1}>
            <IconButton label="Delete order"><Trash2 className="size-4" /></IconButton>
            <IconButton label="More actions"><Ellipsis className="size-4" /></IconButton>
          </Stack>
        </Stack>
        <Stack direction="row" gap={1.5}>
          <Clock className="size-3.5 text-subtle" aria-hidden />
          <span className="text-sm text-muted">Ships on Friday</span>
        </Stack>
        <Stack direction="row">
          <Button><Download className="size-4" aria-hidden />Invoice</Button>
          <Button><Download className="size-4" aria-hidden />Export</Button>
        </Stack>
      </Stack>
    </Card>
  )
}
