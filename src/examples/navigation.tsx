import { useState } from 'react'
import { CalendarDays, FolderKanban, LayoutList, Users } from 'lucide-react'
import { Pagination, Segmented, Tabs, MonthTabs, Breadcrumbs, SortGroup, FiltersMenu, FilterChips, type FilterField, AppliedFilters, FilterSummary, PillRow, SlideText, toast, Stepper, Step, Button, Field, Input, Badge } from '@sarvika/drawingbook'

export function SegmentedSwitch() {
  const [group, setGroup] = useState('teams')
  return (
    <Segmented
      label="Group by"
      value={group}
      onChange={setGroup}
      options={[
        { value: 'teams', label: 'Teams', icon: FolderKanban },
        { value: 'people', label: 'People', icon: Users },
        { value: 'days', label: 'Days', icon: CalendarDays },
      ]}
    />
  )
}

export function SegmentedCounts() {
  const [status, setStatus] = useState('active')
  const [range, setRange] = useState('week')
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Segmented label="Status" value={status} onChange={setStatus} options={[{ value: 'active', label: 'Active', count: 9 }, { value: 'setup', label: 'Needs setup', count: 2 }, { value: 'archived', label: 'Archived', disabled: true }]} />
      <Segmented size="sm" label="Range" value={range} onChange={setRange} options={[{ value: 'today', label: 'Today' }, { value: 'week', label: 'This week' }, { value: 'month', label: 'This month' }]} />
    </div>
  )
}

export function PageTabs() {
  const [section, setSection] = useState('team')
  return <Tabs label="Section" value={section} onChange={setSection} options={[{ value: 'team', label: 'Team', count: 9 }, { value: 'invoices', label: 'Invoices', count: 4 }, { value: 'settings', label: 'Settings' }]} />
}

export function TabVariants() {
  const [a, setA] = useState('orders')
  const [b, setB] = useState('week')
  return (
    <div className="flex flex-col gap-5">
      <Tabs label="With icons" value={a} onChange={setA} options={[{ value: 'orders', label: 'Orders', icon: LayoutList }, { value: 'people', label: 'People', icon: Users }, { value: 'archive', label: 'Archive', icon: FolderKanban, disabled: true }]} />
      <Tabs size="sm" label="Small" value={b} onChange={setB} options={[{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }]} />
    </div>
  )
}

export function MonthSwitcher() {
  const [month, setMonth] = useState('2026-11')
  return <MonthTabs value={month} onChange={setMonth} />
}

export function Trail() {
  return <Breadcrumbs items={[{ label: 'Teams', to: '/teams' }, { label: 'Website', to: '/teams/1' }, { label: 'Grace Hopper' }]} />
}

export function TrailVariants() {
  return (
    <div className="flex flex-col gap-4">
      <Breadcrumbs items={[{ label: 'Orders', to: '/orders' }, { label: 'ORD-1042' }]} />
      <Breadcrumbs items={[{ label: 'People', onSelect: () => toast('Back to the list') }, { label: 'Grace Hopper' }]} />
    </div>
  )
}

export function SlidingText() {
  const [week, setWeek] = useState(3)
  const step = 'h-8 rounded-control px-3 ring-1 ring-field hover:bg-hover'
  return (
    <div className="flex items-center gap-3">
      <button type="button" className={step} aria-label="Previous week" onClick={() => setWeek((w) => w - 1)}>−</button>
      <SlideText value={`Week ${week}`} order={week} className="w-24 text-center text-lg font-semibold" />
      <button type="button" className={step} aria-label="Next week" onClick={() => setWeek((w) => w + 1)}>+</button>
    </div>
  )
}

export function Filters() {
  const [team, setTeam] = useState('')
  const [state, setState] = useState('all')
  const [depts, setDepts] = useState<string[]>([])
  const [day, setDay] = useState('')
  const fields: FilterField[] = [
    { kind: 'select', key: 'team', label: 'Team', value: team, onChange: setTeam, any: 'Any team', options: [{ value: 'web', label: 'Website' }, { value: 'data', label: 'Data platform' }] },
    { kind: 'pills', key: 'state', label: 'State', value: state, onChange: setState, initial: 'all', options: [{ key: 'all', label: 'All', n: 42 }, { key: 'overdue', label: 'Overdue', n: 7 }, { key: 'flagged', label: 'Flagged', n: 3 }] },
    { kind: 'multi', key: 'dept', label: 'Department', value: depts, onChange: setDepts, any: 'All departments', options: [{ value: 'eng', label: 'Engineering' }, { value: 'sales', label: 'Sales' }] },
    { kind: 'date', key: 'day', label: 'Day', value: day, onChange: setDay, placeholder: 'Any day' },
  ]
  return (
    <div className="flex flex-col gap-3">
      <FiltersMenu fields={fields} summary="Showing 9 of 42 people" />
      <FilterChips fields={fields} />
    </div>
  )
}

type SortKey = 'name' | 'total'
type GroupKey = 'none' | 'team' | 'department'

export function SortAndGroup() {
  const [sort, setSort] = useState<SortKey>('name')
  const [reverse, setReverse] = useState(false)
  const [group, setGroup] = useState<GroupKey>('none')
  return (
    <SortGroup<SortKey, GroupKey>
      sorts={[{ key: 'name', label: 'Name', order: ['A to Z', 'Z to A'] }, { key: 'total', label: 'Total', order: ['Largest first', 'Smallest first'] }]}
      sort={sort}
      reverse={reverse}
      onSort={(key, rev) => {
        setSort(key)
        setReverse(rev)
      }}
      groups={[{ key: 'none', label: 'None', icon: LayoutList }, { key: 'team', label: 'Team', icon: FolderKanban }, { key: 'department', label: 'Department', icon: Users }]}
      group={group}
      onGroup={setGroup}
      defaultGroup="none"
      isDefault={sort === 'name' && !reverse && group === 'none'}
      onReset={() => {
        setSort('name')
        setReverse(false)
        setGroup('none')
      }}
    />
  )
}

export function SortOnly() {
  const [sort, setSort] = useState<SortKey>('total')
  const [reverse, setReverse] = useState(false)
  return (
    <SortGroup<SortKey, GroupKey>
      sorts={[{ key: 'name', label: 'Name', order: ['A to Z', 'Z to A'] }, { key: 'total', label: 'Total', order: ['Largest first', 'Smallest first'] }]}
      sort={sort}
      reverse={reverse}
      onSort={(key, rev) => {
        setSort(key)
        setReverse(rev)
      }}
      isDefault={sort === 'total' && !reverse}
      onReset={() => {
        setSort('total')
        setReverse(false)
      }}
      sections={{ fold: () => toast('Folded every section'), unfold: () => toast('Opened every section') }}
    />
  )
}

export function Pills() {
  const [whose, setWhose] = useState<'all' | 'mine' | 'team'>('all')
  return <PillRow label="Whose invoices" value={whose} onChange={setWhose} options={[{ key: 'all', label: 'All', n: 120 }, { key: 'mine', label: 'Mine', n: 18 }, { key: 'team', label: 'My team', n: 64 }]} />
}

export function BarePills() {
  const [state, setState] = useState<'open' | 'closed'>('open')
  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-medium text-ink-2">State</span>
      <PillRow bare label="State" value={state} onChange={setState} options={[{ key: 'open', label: 'Open' }, { key: 'closed', label: 'Closed' }]} />
    </div>
  )
}

const APPLIED = [
  { key: 'team', text: 'Team: Website' },
  { key: 'overdue', text: 'Overdue only' },
  { key: 'month', text: 'November 2026' },
]

export function AppliedFilterChips() {
  const [applied, setApplied] = useState(APPLIED)
  return (
    <div className="flex flex-col gap-3">
      <AppliedFilters items={applied} onRemove={(key) => setApplied((list) => list.filter((i) => i.key !== key))} onClear={() => setApplied([])} />
      <FilterSummary shown={9} total={42} canClear={applied.length > 0} onClear={() => setApplied(APPLIED)} />
    </div>
  )
}

export function Pages() {
  const [page, setPage] = useState(3)
  const [size, setSize] = useState(25)
  return <Pagination page={page} pageSize={size} total={470} onPage={setPage} sizes={[25, 50, 100]} onPageSize={setSize} noun="invoices" />
}

export function PagesShort() {
  const [page, setPage] = useState(1)
  return (
    <div className="flex flex-col gap-4">
      <Pagination page={page} pageSize={10} total={34} onPage={setPage} noun="orders" />
      <Pagination page={1} pageSize={25} total={12} onPage={() => undefined} noun="orders" />
    </div>
  )
}

const ORDER_STEPS = ['Customer', 'Items', 'Delivery', 'Review']

export function Steps() {
  const [at, setAt] = useState(1)
  return (
    <div className="flex flex-col gap-5">
      <Stepper activeStep={at} label="New order">
        {ORDER_STEPS.map((label, i) => <Step key={label} step={i} label={label} />)}
      </Stepper>
      <div className="flex gap-2">
        <Button disabled={at === 0} onClick={() => setAt(at - 1)}>Back</Button>
        <Button variant="primary" disabled={at === ORDER_STEPS.length} onClick={() => setAt(at + 1)}>{at >= ORDER_STEPS.length - 1 ? 'Place order' : 'Continue'}</Button>
      </div>
    </div>
  )
}

export function StepsOnTrack() {
  const [at, setAt] = useState(2)
  return (
    <Stepper activeStep={at} track="on-track" onStepClick={setAt} label="New order">
      <Step step={0} label="Customer" />
      <Step step={1} label="Items" />
      <Step step={2} label="Delivery" optional />
      <Step step={3} label="Review" />
    </Stepper>
  )
}

export function StepsVertical() {
  const [at, setAt] = useState(1)
  const [name, setName] = useState('Website')
  return (
    <Stepper activeStep={at} orientation="vertical" track="on-track" onStepClick={setAt} label="New team" className="max-w-md">
      <Step step={0} label="Name" description={name} />
      <Step step={1} label="People" description="Who works in the team">
        {at === 1 && (
          <div className="flex flex-col gap-3">
            <Field label="Team name"><Input value={name} onChange={(e) => setName(e.target.value)} /></Field>
            <div><Button size="sm" variant="primary" onClick={() => setAt(2)}>Continue</Button></div>
          </div>
        )}
      </Step>
      <Step step={2} label="Roles" description="What each person can change" />
      <Step step={3} label="Review" />
    </Stepper>
  )
}

export function StepStates() {
  return (
    <div className="flex flex-col gap-8">
      <Stepper activeStep={2} label="Import">
        <Step step={0} label="Upload" state="ok" />
        <Step step={1} label="Match columns" state="warn" description="2 columns skipped" />
        <Step step={2} label="Check rows" state="bad" description="14 rows with errors" />
        <Step step={3} label="Import" disabled />
      </Stepper>
      <Stepper activeStep={1} orientation="vertical" density="compact" label="Setup">
        <Step step={0} label="Account" />
        <Step step={1} label="Billing" description="Card or invoice" endContent={<Badge tone="amber" size="sm">Due</Badge>} />
        <Step step={2} label="Branding" optional />
        <Step step={3} label="Invite people" indicator={<Users className="size-3.5" />} />
      </Stepper>
    </div>
  )
}

export function StepsNarrow() {
  const [at, setAt] = useState(1)
  return (
    <div className="flex flex-col gap-8">
      <div className="w-72 max-w-full">
        <Stepper activeStep={at} onStepClick={setAt} label="New order">
          {ORDER_STEPS.map((label, i) => <Step key={label} step={i} label={label} disabled={i === 2} />)}
        </Stepper>
      </div>
      <div className="w-72 max-w-full">
        <Stepper activeStep={at} track="on-track" narrow="label" label="New order">
          {ORDER_STEPS.map((label, i) => <Step key={label} step={i} label={label} />)}
        </Stepper>
      </div>
    </div>
  )
}
