import { useState } from 'react'
import { AlertTriangle, CircleDollarSign, Download, Inbox, Plus } from 'lucide-react'
import { Avatar, AvatarStack, BarList, Breadcrumbs, Button, Card, Collapse, Dot, FieldList, Figure, PRESET_COLORS, PageHeader, Person, PersonList, PersonTag, Progress, ProgressNote, SectionHeading, Segmented, SidePanel, Skeleton, Stack, Stat, StatArea, StatCells, StatColumns, StatDots, StatSegments, SummaryBar, Tag, Text, TextLink, toast } from '@sarvika/drawingbook'
import { PEOPLE, TEAMS } from '../sample'

const NAMES = PEOPLE.map((p) => p.name).concat(['Barbara Liskov', 'Donald Knuth'])

const money = (n: number) => `$${n.toLocaleString('en-US')}`

export function Header() {
  return (
    <PageHeader
      eyebrow="Billing"
      title="Invoices"
      count={42}
      description="Invoices of the month, with the ones that need a look."
      actions={<Button><Download className="size-4" aria-hidden />Export</Button>}
    />
  )
}

export function HeaderVariants() {
  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Orders" />
      <PageHeader title="Orders" count={128} description="Every order of the store, newest first." />
      <PageHeader
        eyebrow={<Breadcrumbs items={[{ label: 'Teams', to: '/teams' }, { label: 'Website' }]} />}
        title="Website"
        count="9 people"
        description="The team that runs the store front."
        filters={<Segmented size="sm" label="Range" value="month" onChange={() => undefined} options={[{ value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }]} />}
        actions={<><Button>Edit</Button><Button variant="primary"><Plus className="size-4" aria-hidden />Add a person</Button></>}
      />
    </div>
  )
}

export function CardSections() {
  return (
    <Card title="Order 1042" note="Placed on March 3" divided className="max-w-lg">
      <FieldList items={[{ label: 'Customer', value: 'Northwind' }, { label: 'Team', value: 'Website' }]} />
      <BarList total={12} items={[{ key: 'desks', name: 'Desks', value: 7 }, { key: 'chairs', name: 'Chairs', value: 4 }, { key: 'lamps', name: 'Lamps', value: 1 }]} />
      <Stack direction="row" justify="between">
        <Text size="sm" tone="muted">Total</Text>
        <Text weight="semibold" tone="ink" tabular>$1,240.00</Text>
      </Stack>
    </Card>
  )
}

export function CardFooter() {
  return (
    <Card
      className="max-w-lg"
      title="Order 1042"
      note="Ready to ship"
      footer={<><Button>Cancel order</Button><Button variant="primary">Ship order</Button></>}
    >
      <FieldList items={[{ label: 'Customer', value: 'Northwind' }, { label: 'Total', value: '$1,240.00' }]} />
    </Card>
  )
}

export function CardOutline() {
  return (
    <Card className="max-w-lg" title="Send the invoice" note="Check the details first">
      <Card variant="outline" bodyClassName="p-3">
        <FieldList items={[{ label: 'Invoice', value: 'INV-2207' }, { label: 'Total', value: '$12,400.00' }]} />
      </Card>
    </Card>
  )
}

export function CardVariants() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card><p className="text-sm text-ink-2">Body only: no header row.</p></Card>
      <Card title="Title and note" note="November 2026"><p className="text-sm text-ink-2">The note sits beside the title.</p></Card>
      <Card title="Icon and actions" icon={CircleDollarSign} actions={<Button size="sm">Open</Button>}><p className="text-sm text-ink-2">The icon leads the title; actions sit on the right.</p></Card>
      <Card title="Flush" flush><div className="border-t border-line-soft px-5 py-3 text-sm text-ink-2">No padding: for a table or a list edge to edge.</div></Card>
      <Card title="Loading" loading skeleton={<Skeleton className="h-16 w-full" />} />
      <Card title="Error" error="Could not load this card" onRetry={() => undefined} />
    </div>
  )
}

export function CardStates() {
  const [state, setState] = useState<'ready' | 'loading' | 'fetching' | 'error'>('ready')
  const run = (next: 'loading' | 'fetching' | 'error') => {
    setState(next === 'error' ? 'loading' : next)
    window.setTimeout(() => setState(next === 'error' ? 'error' : 'ready'), 1800)
  }
  return (
    <Card
      title="Revenue by team"
      note="November 2026"
      icon={CircleDollarSign}
      loading={state === 'loading'}
      fetching={state === 'fetching'}
      error={state === 'error' ? 'Could not load this card' : undefined}
      onRetry={() => setState('ready')}
      actions={
        <>
          <Button size="sm" onClick={() => run('loading')}>Load</Button>
          <Button size="sm" onClick={() => run('fetching')}>Refresh</Button>
          <Button size="sm" onClick={() => run('error')}>Fail</Button>
        </>
      }
    >
      <p className="text-sm text-ink-2">Website 62% · Data platform 28% · Operations 10%</p>
    </Card>
  )
}

export function Heading() {
  return (
    <div className="flex flex-col gap-6">
      <SectionHeading title="Your team" note="7 people" to="/team" link="See everyone" />
      <SectionHeading title="Recent orders" note="Last 30 days" />
      <SectionHeading title="A title alone" />
    </div>
  )
}

export function Folding() {
  const [open, setOpen] = useState(false)
  return (
    <div className="flex flex-col gap-3">
      <div><Button size="sm" onClick={() => setOpen((o) => !o)} aria-expanded={open}>{open ? 'Hide' : 'Show'} details</Button></div>
      <Collapse open={open}>
        <p className="text-sm text-muted">Collapse animates its height when it opens and closes.</p>
      </Collapse>
    </div>
  )
}

export function DetailsPanel() {
  const [index, setIndex] = useState<number | null>(0)
  const person = index === null ? undefined : PEOPLE[index]
  if (index === null || !person) return <Button onClick={() => setIndex(0)}>Open the panel</Button>
  return (
    <div className="h-64">
      <SidePanel
        mode="inline"
        label="Person details"
        header={<Person name={person.name} sub={person.email} />}
        unit="person"
        onPrev={index > 0 ? () => setIndex(index - 1) : undefined}
        onNext={index < PEOPLE.length - 1 ? () => setIndex(index + 1) : undefined}
        onClose={() => setIndex(null)}
        expandTo={`/people/${person.id}`}
        expandLabel="Open the profile"
        actions={<Button size="sm">Message</Button>}
      >
        <div className="p-4 text-sm text-muted">The panel body scrolls on its own.</div>
      </SidePanel>
    </div>
  )
}

export function PanelVariants() {
  const [inline, setInline] = useState(true)
  const [sheet, setSheet] = useState<number | null>(null)
  const person = sheet === null ? undefined : PEOPLE[sheet]
  return (
    <div className="flex flex-col gap-4">
      {inline && (
        <div className="h-56 overflow-hidden rounded-float ring-1 ring-line">
          <SidePanel
            mode="inline"
            flush
            label="Order details"
            header={<span className="font-semibold">ORD-1042</span>}
            unit="order"
            onClose={() => setInline(false)}
            footer={<div className="flex justify-end gap-2"><Button size="sm" variant="ghost" onClick={() => setInline(false)}>Cancel</Button><Button size="sm" variant="primary" onClick={() => setInline(false)}>Save</Button></div>}
          >
            <div className="p-4 text-sm text-muted">Flush: no border or shadow of its own, with a footer. No arrows when there is nothing to move to.</div>
          </SidePanel>
        </div>
      )}
      <div className="flex gap-2">
        {!inline && <Button onClick={() => setInline(true)}>Open the order</Button>}
        <Button onClick={() => setSheet(0)}>Open as a sheet</Button>
      </div>
      {sheet !== null && person && (
        <SidePanel
          mode="sheet"
          label="Person details"
          header={<Person name={person.name} sub={person.email} />}
          unit="person"
          onPrev={sheet > 0 ? () => setSheet(sheet - 1) : undefined}
          onNext={sheet < PEOPLE.length - 1 ? () => setSheet(sheet + 1) : undefined}
          onClose={() => setSheet(null)}
        >
          <div className="p-4 text-sm text-muted">The sheet covers the page from the right and keeps the focus inside. Escape closes it.</div>
        </SidePanel>
      )}
    </div>
  )
}

export function Stats() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Stat label="Revenue" value="$48,200" note="This month" icon={CircleDollarSign} delta="+6% on last month" bottom={<StatArea data={[4, 7, 6, 9, 8, 11, 10, 13]} />} />
      <Stat label="Overdue" value="3" tone="warn" highlight="warn" icon={AlertTriangle} note="Send a reminder" graph={<StatDots total={20} left={3} />} />
      <Stat label="Paid" value="12" unit="invoices" tone="good" note="Of 15 sent" graph={<StatSegments total={15} done={12} />} />
      <Stat label="Open requests" value="148" tone="bad" icon={Inbox} delta="12 more than last week" down side={<StatColumns data={[3, 5, 4, 8, 6, 9]} tone="bad" />} onClick={() => undefined} />
    </div>
  )
}

export function StatStates() {
  const [active, setActive] = useState(true)
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <Stat label="With progress" value="68%" note="Of the quarter's target" progress={0.68} />
      <Stat label="Active filter" value="7" note="Press to toggle" tone="warn" active={active} onClick={() => setActive((a) => !a)} />
      <Stat label="Opens a dialog" value="3" note="Press to open" opens onClick={() => toast('Opened')} />
      <Stat label="Links to a page" value="$12,400" note="Revenue this week" to="/reports" />
      <Stat label="Loading" value="128" note="Loads after 300ms" loading />
      <Stat label="Compact" value="42" unit="orders" note="A small figure, no graphs" compact />
    </div>
  )
}

export function GraphTones() {
  const data = [3, 5, 4, 8, 6, 9, 7, 10]
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {(['accent', 'good', 'warn', 'bad'] as const).map((tone) => (
        <Stat key={tone} label={tone} value="64" note="StatColumns, StatSegments, StatArea" side={<StatColumns data={data} tone={tone} />} graph={<StatSegments total={10} done={6} tone={tone} />} bottom={<StatArea data={data} tone={tone} />} />
      ))}
    </div>
  )
}

export function Cells() {
  return (
    <Card flush>
      <StatCells
        columns={3}
        items={[
          { key: 'a', label: 'Invoices sent', value: 15 },
          { key: 'b', label: 'Paid', value: 12, tone: 'good', note: 'On time' },
          { key: 'c', label: 'Overdue', value: 3, tone: 'warn', note: 'Need a reminder' },
        ]}
      />
    </Card>
  )
}

export function CellColumns() {
  return (
    <div className="flex flex-col gap-4">
      <Card flush>
        <StatCells columns={2} items={[{ key: 'a', label: 'Open', value: 18 }, { key: 'b', label: 'Closed', value: 240, unit: 'orders', tone: 'good', note: 'This year' }]} />
      </Card>
      <Card flush>
        <StatCells
          columns={4}
          items={[
            { key: 'a', label: 'Revenue', value: '$48,200', to: '/reports' },
            { key: 'b', label: 'Orders', value: 1240 },
            { key: 'c', label: 'Returns', value: 31, tone: 'warn', note: 'Up 4%' },
            { key: 'd', label: 'Failed payments', value: 6, tone: 'bad', note: 'Need a call' },
          ]}
        />
      </Card>
    </div>
  )
}

export function Summary() {
  const [filter, setFilter] = useState('overdue')
  return (
    <SummaryBar
      items={[
        { key: 'all', label: 'Invoices', value: 42, note: 'This month', active: filter === 'all', onClick: () => setFilter('all') },
        { key: 'overdue', label: 'Overdue', value: 7, unit: 'invoices', note: 'Need a reminder', tone: 'warn', active: filter === 'overdue', onClick: () => setFilter('overdue') },
        { key: 'paid', label: 'Paid', value: 35, unit: 'invoices', note: 'Nothing to do', tone: 'good', active: filter === 'paid', onClick: () => setFilter('paid') },
      ]}
    />
  )
}

export function ProgressBar() {
  const [done, setDone] = useState(17)
  const target = 40
  const expected = 20
  const state = done > target ? 'bad' : done >= target ? 'ok' : done < expected - 2 ? 'warn' : undefined
  const words = state === 'bad' ? `Over by ${done - target}` : state === 'ok' ? 'Complete' : state === 'warn' ? `Behind by ${expected - done}` : 'On pace'
  return (
    <div className="flex max-w-xl flex-col gap-3">
      <Figure value={done} unit="tasks" size="hero" />
      <Progress value={done / target} marker={expected / target} state={state} label="Tasks this sprint" valueText={`${done} of ${target} tasks`} />
      <ProgressNote state={state} detail={`${done} of ${target} tasks`}>{words}</ProgressNote>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" onClick={() => setDone((v) => Math.max(0, v - 4))}>−4</Button>
        <Button size="sm" onClick={() => setDone((v) => v + 4)}>+4</Button>
        <Button size="sm" onClick={() => setDone(40)}>Complete</Button>
        <Button size="sm" onClick={() => setDone(46)}>Over</Button>
      </div>
    </div>
  )
}

export function ProgressStates() {
  return (
    <div className="flex max-w-xl flex-col gap-5">
      {([
        [undefined, 0.45, 'On pace'],
        ['warn', 0.25, 'Behind by 8'],
        ['ok', 1, 'Complete'],
        ['bad', 1, 'Over by 6'],
      ] as const).map(([state, value, words]) => (
        <div key={words} className="flex flex-col gap-1.5">
          <Progress value={value} marker={0.5} state={state} label={words} valueText={words} />
          <ProgressNote state={state} detail={state ?? 'no state'}>{words}</ProgressNote>
        </div>
      ))}
      <Progress value={0.6} label="Without a mark" valueText="60%" />
      <Progress value={0.6} color={PRESET_COLORS[3]} height="h-3" label="Own color, taller" valueText="60%" />
    </div>
  )
}

export function Figures() {
  return (
    <div className="flex items-baseline gap-8">
      <Figure value="92" unit="%" size="small" />
      <Figure value="1,240" unit="orders" />
      <Figure value="$48,200" size="hero" />
    </div>
  )
}

export function RankedBars() {
  return (
    <BarList
      total={48200}
      format={money}
      unit="dollars"
      items={[
        { key: 'web', name: 'Website', code: 'WEB', value: 29900, color: PRESET_COLORS[0] },
        { key: 'data', name: 'Data platform', code: 'DATA', value: 13500, color: PRESET_COLORS[3] },
        { key: 'ops', name: 'Operations', code: 'OPS', value: 4800, color: PRESET_COLORS[6] },
      ]}
    />
  )
}

export function Tags() {
  const [web, data] = TEAMS
  return (
    <div className="flex flex-wrap items-center gap-6">
      {web && <Tag name={web.name} code={web.code} color={web.color} detail="Example Co." />}
      {data && <Tag name={data.name} code={data.code} color={data.color} size="lg" />}
      <Tag name="Unassigned" code="—" />
      {web && <Tag name={web.name} code={web.code} color={web.color} detail="Example Co." size="lg" />}
    </div>
  )
}

export function TagSizes() {
  const [web] = TEAMS
  if (!web) return null
  return (
    <div className="flex flex-wrap items-center gap-6">
      <Tag name={web.name} code={web.code} color={web.color} size="sm" />
      <Tag name={web.name} code={web.code} color={web.color} />
      <Tag name={web.name} code={web.code} color={web.color} size="lg" />
      <Tag name={web.name} code={web.code} color={web.color} layout="inline" size="sm" />
      <Tag name={web.name} code={web.code} color={web.color} layout="inline" detail="Example Co." />
    </div>
  )
}

export function TagMarks() {
  return (
    <div className="flex flex-col gap-3">
      {(['dot', 'square'] as const).map((mark) => (
        <div key={mark} className="flex flex-wrap items-center gap-6">
          {TEAMS.map((t) => <Tag key={t.code} name={t.name} code={t.code} color={t.color} mark={mark} layout="inline" />)}
        </div>
      ))}
    </div>
  )
}

export function Dots() {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-2">{PRESET_COLORS.map((c) => <Dot key={c} color={c} size={12} />)}</div>
      <div className="flex items-center gap-3">{[6, 8, 10, 12, 16].map((size) => <Dot key={size} color={PRESET_COLORS[0]} size={size} />)}</div>
    </div>
  )
}

export function Avatars() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {[20, 24, 28, 32, 40, 64].map((size, i) => <Avatar key={size} name={NAMES[i] ?? ''} size={size} alone />)}
      <Avatar name="Grace Hopper" size={40} status="online" alone />
      <Avatar name="Alan Turing" size={40} status="away" alone />
      <Avatar name="Katherine Johnson" size={40} status="offline" alone />
    </div>
  )
}

const PHOTO = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#7aa6c2"/><circle cx="32" cy="26" r="12" fill="#f1d9c4"/><rect x="12" y="42" width="40" height="30" rx="20" fill="#2f4858"/></svg>')}`

export function AvatarVariants() {
  return (
    <div className="flex flex-wrap items-center gap-6 text-sm">
      <span className="flex items-center gap-2"><Avatar name="Grace Hopper" size={40} alone />Initials</span>
      <span className="flex items-center gap-2"><Avatar name="Grace Hopper" size={40} src={PHOTO} alone />Photo</span>
      <span className="flex items-center gap-2"><Avatar name="Grace Hopper" size={40} src="/missing.png" alone />Photo that failed</span>
      <span className="flex items-center gap-2"><Avatar name="Same seed" seed={7} size={40} alone /><Avatar name="Other name" seed={7} size={40} alone />Same seed, same color</span>
    </div>
  )
}

export function Stacks() {
  return (
    <div className="flex flex-wrap items-center gap-6">
      <AvatarStack label="Team" people={NAMES.map((name) => ({ key: name, name }))} />
      <AvatarStack label="Reviewers" size={24} max={2} people={NAMES.slice(0, 3).map((name) => ({ key: name, name }))} />
      <AvatarStack label="Owners" size={40} people={NAMES.slice(0, 3).map((name, i) => ({ key: name, name, src: i === 0 ? PHOTO : null, title: `${name} · Owner` }))} />
    </div>
  )
}

export function People() {
  return (
    <div className="flex flex-wrap items-center gap-8">
      <Person name="Grace Hopper" sub="Engineering" code="E-0102" size={32} />
      <PersonTag name="Alan Turing" />
      <PersonList people={NAMES.slice(0, 4).map((name) => ({ name }))} />
    </div>
  )
}

export function PersonVariants() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-8">
        <Person name="Ada Lovelace" size={24} />
        <Person name="Ada Lovelace" sub="Finance" size={28} />
        <Person name="Ada Lovelace" sub="Finance" code="E-0101" size={40} src={PHOTO} />
        <Person name="Ada Lovelace" sub="Name as a link" size={32}><TextLink to="/people/1" className="truncate font-medium">Ada Lovelace</TextLink></Person>
      </div>
      <div className="flex flex-wrap items-center gap-8">
        <PersonTag name="Grace Hopper" src={PHOTO} />
        <PersonList people={[]} />
        <PersonList people={[]} empty="Nobody yet" />
      </div>
    </div>
  )
}

