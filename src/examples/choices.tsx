import { useState } from 'react'
import { Clock, Search } from 'lucide-react'
import { Card, ChipGroup, ConfirmInline, FieldList, Grid, OptionGroup, Stack, Text } from '@sarvika/drawingbook'

const SEARCHES = [
  { value: 'unpaid', label: 'Unpaid orders', icon: Search },
  { value: 'week', label: 'This week', icon: Clock },
  { value: 'large', label: 'Over $5,000', icon: Search },
  { value: 'returns', label: 'Returns', icon: Search, disabled: true },
]

export function ChipGroups() {
  const [picked, setPicked] = useState('')
  const [on, setOn] = useState<string[]>(['week'])
  const toggle = (v: string) => setOn((s) => (s.includes(v) ? s.filter((x) => x !== v) : [...s, v]))
  return (
    <Stack gap={5}>
      <ChipGroup label="Saved searches" items={SEARCHES} onPick={setPicked} />
      <Text as="p" size="sm" tone="muted">Picked: {picked || 'nothing yet'}</Text>
      <ChipGroup label="Quick filters" items={SEARCHES.map(({ icon: _icon, ...s }) => s)} selected={on} onPick={toggle} />
    </Stack>
  )
}

const DUPLICATES = [
  { value: 'skip', label: 'Skip them', description: 'Rows that match a record are left out' },
  { value: 'update', label: 'Update the record', description: 'The row replaces the record’s values' },
  { value: 'keep', label: 'Keep both', description: 'A new record is added next to the old one' },
]

export function OptionGroups() {
  const [mode, setMode] = useState(['skip'])
  return (
    <Grid mode="wide" span={6}>
      <OptionGroup label="How should duplicates be handled?" options={DUPLICATES} value={mode} onChange={setMode} />
      <OptionGroup label="Which columns should the export include?" options={[{ value: 'total', label: 'Total' }, { value: 'customer', label: 'Customer' }, { value: 'status', label: 'Status' }]} multiple defaultValue={['total']} />
    </Grid>
  )
}

export function AskedOnce() {
  const [answer, setAnswer] = useState('')
  return (
    <Stack maxWidth="md">
      <OptionGroup label="Which plan should the team move to?" options={[{ value: 'team', label: 'Team', description: 'Up to 20 people, $12 each a month' }, { value: 'business', label: 'Business', description: 'Unlimited people, $20 each a month' }]} note="Anything to add?" onSubmit={(a) => setAnswer(JSON.stringify(a))} />
      {answer && <Text as="code" size="xs" tone="muted" mono>{answer}</Text>}
    </Stack>
  )
}

export function InlineConfirmations() {
  return (
    <Grid span={6}>
      <ConfirmInline title="Delete 3 draft orders?" message="They are removed for everyone and cannot be restored." confirmLabel="Delete" onConfirm={() => new Promise((r) => setTimeout(r, 800))} />
      <ConfirmInline title="Send the invoice to Northwind?" message="It goes to billing@northwind.example." confirmLabel="Send" tone="default" onConfirm={() => {}}>
        <Card variant="outline" padding={3}><FieldList items={[{ label: 'Invoice', value: 'INV-2207' }, { label: 'Total', value: '$12,400.00' }]} /></Card>
      </ConfirmInline>
    </Grid>
  )
}
