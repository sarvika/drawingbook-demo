import { useEffect, useState } from 'react'
import { Code2 } from 'lucide-react'
import { Badge, Button, Card, CodeBlock, ListButton, CopyButton, Disclosure, FieldList, Grid, LinkList, Stack, StepList, Text, type StepListItem } from '@sarvika/drawingbook'

export function RecordCard() {
  return (
    <Stack maxWidth="xl">
      <Card title="Order 1042" note="Created Mon 9:12 AM" actions={<Badge tone="green">Paid</Badge>} paddingY={2}>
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
    </Stack>
  )
}

export function Links() {
  return (
    <Grid mode="wide" span={6}>
      <LinkList
        numbered
        label="Sources"
        items={[
          { title: 'Revenue report, November', href: '/reports/revenue', meta: 'Report', snippet: 'Paid orders by region and month.' },
          { title: 'Pricing for teams', href: 'https://example.com/pricing', snippet: 'Plans for up to 20 people and for larger teams.' },
        ]}
      />
      <LinkList items={[{ title: 'Order 1042', href: '/orders/1042', meta: 'Northwind' }, { title: 'Order 1039', href: '/orders/1039', meta: 'Globex' }]} />
    </Grid>
  )
}

export function Disclosures() {
  return (
    <Stack>
      <Disclosure label="Raw data" icon={Code2} meta="4 fields">
        <CodeBlock language="json">{JSON.stringify({ id: 1042, customer: 'Northwind', total: 12400, status: 'paid' }, null, 2)}</CodeBlock>
      </Disclosure>
      <Disclosure label="Advanced settings" defaultOpen>
        <Text as="p" size="sm" tone="muted">Rounding, time zone and currency of the export.</Text>
      </Disclosure>
    </Stack>
  )
}

export function CopyButtons() {
  return (
    <Stack direction="row" gap={3} wrap>
      <Text mono size="sm">ORD-1042</Text>
      <CopyButton value="ORD-1042" label="Copy order number" />
      <CopyButton value="https://example.com/orders/1042" label="Copy link" showLabel variant="secondary" />
    </Stack>
  )
}

const IMPORT: StepListItem[] = [
  { key: 'read', label: 'Read file', status: 'done', detail: '1,204 rows' },
  { key: 'match', label: 'Match columns', status: 'done', content: <Text as="p" size="sm" tone="muted">Amount → Total, Client → Customer</Text> },
  { key: 'check', label: 'Check values', status: 'error', detail: 'Row 48 has no amount', content: <Text as="p" size="sm" tone="muted">Fix the row in the file and import it again, or skip it.</Text> },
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
    <Stack gap={4} align="start">
      <StepList label="Plan" items={labels.map((label, i) => ({ key: label, label, status: i < at ? 'done' : i === at ? 'running' : 'pending' }))} />
      <Button onClick={() => setAt(0)}>Run again</Button>
    </Stack>
  )
}

export function CodeBlocks() {
  return (
    <Stack maxWidth="lg">
      <CodeBlock label="Request" language="json">{JSON.stringify({ order: 1042, items: [{ sku: 'A-17', quantity: 2 }], ship: 'express' }, null, 2)}</CodeBlock>
    </Stack>
  )
}

const ORDERS_PAGE = `import { DataTable, PageHeader } from '@sarvika/drawingbook'

export function OrdersPage({ orders }: { orders: Order[] }) {
  // Newest first
  const rows = orders.toSorted((a, b) => b.placed - a.placed)
  return (
    <>
      <PageHeader title="Orders" />
      <DataTable rows={rows} columns={COLUMNS} />
    </>
  )
}`

export function CodeFile() {
  return <CodeBlock language="tsx" fileName="OrdersPage.tsx" fileHref="/orders/source" lineNumbers highlightLines={[5, 6]}>{ORDERS_PAGE}</CodeBlock>
}

export function CodeConsole() {
  return <CodeBlock tone="console" language="sql" fileName="top-customers.sql" lineNumbers startLine={12}>{'SELECT customer, SUM(total) AS revenue\nFROM orders\nWHERE status = \'paid\'\nGROUP BY customer\nORDER BY revenue DESC\nLIMIT 10;'}</CodeBlock>
}

export function CodeWrapped() {
  return (
    <Stack maxWidth="md">
      <CodeBlock wrap copy={false}>{'2026-12-11 09:42:07 INFO order 1042 paid by Northwind, total $12,400, shipped express to the Seattle warehouse'}</CodeBlock>
    </Stack>
  )
}

const SAVED = [
  { id: 'a', title: 'Revenue by region', when: 'Today' },
  { id: 'b', title: 'Top customers this quarter', when: 'Mon' },
  { id: 'c', title: 'Orders waiting for payment', when: 'Nov 28' },
]

export function ListButtons() {
  const [current, setCurrent] = useState('a')
  return (
    <Stack as="ul" gap={0.5} width={288}>
      {SAVED.map((v) => <li key={v.id}><ListButton current={v.id === current} detail={v.when} onClick={() => setCurrent(v.id)}>{v.title}</ListButton></li>)}
    </Stack>
  )
}
