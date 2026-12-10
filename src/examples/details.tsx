import { useEffect, useState } from 'react'
import { Code2 } from 'lucide-react'
import { Badge, Button, Card, CopyButton, Disclosure, FieldList, LinkList, StepList, type StepListItem } from '@sarvika/drawingbook'

export function RecordCard() {
  return (
    <Card title="Order 1042" note="Created Mon 9:12 AM" actions={<Badge tone="green">Paid</Badge>} bodyClassName="px-5 pb-5 pt-2" className="max-w-xl">
      <FieldList
        items={[
          { label: 'Customer', value: 'Northwind' },
          { label: 'Total', value: '$12,400.00' },
          { label: 'Owner', value: 'Grace Hopper' },
          { label: 'Due', value: '' },
          { label: 'Notes', value: 'Split into two shipments; the second leaves on Thursday.', wide: true },
        ]}
      />
    </Card>
  )
}

export function Links() {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <LinkList
        numbered
        label="Sources"
        items={[
          { title: 'Revenue report, November', href: '/reports/revenue', meta: 'Report', snippet: 'Paid orders by region and month.' },
          { title: 'Pricing for teams', href: 'https://example.com/pricing', snippet: 'Plans for up to 20 people and for larger teams.' },
        ]}
      />
      <LinkList items={[{ title: 'Order 1042', href: '/orders/1042', meta: 'Northwind' }, { title: 'Order 1039', href: '/orders/1039', meta: 'Globex' }]} />
    </div>
  )
}

export function Disclosures() {
  return (
    <div className="flex flex-col gap-3">
      <Disclosure label="Raw data" icon={Code2} meta="4 fields">
        <pre className="rounded-control bg-panel p-3 font-mono text-xs">{JSON.stringify({ id: 1042, customer: 'Northwind', total: 12400, status: 'paid' }, null, 2)}</pre>
      </Disclosure>
      <Disclosure label="Advanced settings" defaultOpen>
        <p className="text-sm text-muted">Rounding, time zone and currency of the export.</p>
      </Disclosure>
    </div>
  )
}

export function CopyButtons() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="font-mono text-sm">ORD-1042</span>
      <CopyButton value="ORD-1042" label="Copy order number" />
      <CopyButton value="https://example.com/orders/1042" label="Copy link" showLabel variant="secondary" />
    </div>
  )
}

const IMPORT: StepListItem[] = [
  { key: 'read', label: 'Read file', status: 'done', detail: '1,204 rows' },
  { key: 'match', label: 'Match columns', status: 'done', content: <p className="text-sm text-muted">Amount → Total, Client → Customer</p> },
  { key: 'check', label: 'Check values', status: 'error', detail: 'Row 48 has no amount', content: <p className="text-sm text-muted">Fix the row in the file and import it again, or skip it.</p> },
  { key: 'save', label: 'Save records', status: 'skipped' },
]

export function ImportSteps() {
  return <StepList label="Import" items={IMPORT} />
}

export function RunningSteps() {
  const labels = ['Find paid orders', 'Total them by region', 'Rank the regions']
  const [at, setAt] = useState(0)
  useEffect(() => {
    if (at > labels.length) return
    const timer = window.setTimeout(() => setAt((n) => n + 1), 900)
    return () => window.clearTimeout(timer)
  }, [at, labels.length])
  return (
    <div className="flex flex-col gap-4">
      <StepList label="Plan" items={labels.map((label, i) => ({ key: label, label, status: i < at ? 'done' : i === at ? 'running' : 'pending' }))} />
      <Button className="self-start" onClick={() => setAt(0)}>Run again</Button>
    </div>
  )
}
