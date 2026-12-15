import { useState } from 'react'
import { ColorInput, Field, FileInput, Grid, Input, PRESET_COLORS, SearchInput, Select, Stack, Text, Textarea, DateInput, TimeInput, TimeSegmentInput, TimeRangeField, DateTimeInput, DateTimeRangeField, HourCycleProvider, Segmented, MonthPicker, DateRangeField, MultiSelect, CheckBox, Switch, monthLabel } from '@sarvika/drawingbook'

export function TextInput() {
  const [name, setName] = useState('Website relaunch')
  return (
    <Stack maxWidth="xl" gap={5}>
      <Field label="Project name" hint="Shown on invoices and reports.">
          <Input value={name} onChange={(e) => setName(e.target.value)} />
      </Field>
      <Field label="Purchase order" optional>
        <Input placeholder="PO-2026-114" />
      </Field>
    </Stack>
  )
}

export function FieldStates() {
  return (
    <Stack maxWidth="3xl">
      <Grid span={{ md: 4, lg: 6 }}>
        <Field label="Empty">
          <Input placeholder="Placeholder" />
        </Field>
        <Field label="Filled" hint="A hint under the field.">
          <Input defaultValue="Website relaunch" />
        </Field>
        <Field label="Optional" optional>
          <Input placeholder="Can stay empty" />
        </Field>
        <Field label="Client code" error="A client code is 2 to 6 capital letters.">
          <Input defaultValue="nw-01" aria-invalid />
        </Field>
        <Field label="Read only" hint="Shown, but cannot be changed.">
          <Input value="ORD-1042" readOnly />
        </Field>
        <Field label="Disabled">
          <Input value="Locked after the month closes" disabled readOnly />
        </Field>
      </Grid>
    </Stack>
  )
}

export function TextareaField() {
  const [note, setNote] = useState('')
  return (
    <Stack maxWidth="3xl">
      <Grid span={{ md: 4, lg: 6 }}>
        <Field label="Description" hint="A sentence or two.">
          <Textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="What the order is for" />
        </Field>
        <Field label="Reason" error="Say why the order was canceled.">
          <Textarea rows={3} defaultValue="" aria-invalid />
        </Field>
        <Field label="Disabled">
          <Textarea rows={3} value="Closed orders cannot be changed." disabled readOnly />
        </Field>
      </Grid>
    </Stack>
  )
}

export function Search() {
  const [q, setQ] = useState('')
  return <SearchInput value={q} onChange={setQ} searches={['people', 'teams', 'invoices']} count={q ? { shown: 3, total: 42 } : undefined} />
}

export function SearchVariants() {
  const [left, setLeft] = useState('')
  const [right, setRight] = useState('Grace')
  return (
    <Stack direction="row" justify="between" gap={4} wrap>
      <SearchInput value={left} onChange={setLeft} placeholder="Search orders" grow="right" />
      <SearchInput value={right} onChange={setRight} placeholder="Search people" grow="left" count={{ shown: 2, total: 42 }} />
    </Stack>
  )
}

export function SelectField() {
  const [role, setRole] = useState('pm')
  return (
    <Stack maxWidth="xs">
      <Field label="Role">
        <Select value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="employee">Employee</option>
          <option value="pm">Manager</option>
          <option value="admin">Admin</option>
        </Select>
      </Field>
    </Stack>
  )
}

export function SelectGrouped() {
  const [team, setTeam] = useState('')
  return (
    <Stack maxWidth="sm">
      <Field label="Team" hint="Grouped, searchable, with codes as hints.">
        <Select value={team} onChange={(e) => setTeam(e.target.value)} placeholder="Choose a team" searchable>
          <optgroup label="Product">
            <option value="web" data-hint="WEB">Website</option>
            <option value="app" data-hint="APP">Mobile app</option>
          </optgroup>
          <optgroup label="Platform">
            <option value="data" data-hint="DATA">Data platform</option>
            <option value="ops" data-hint="OPS" disabled>Operations (closed)</option>
          </optgroup>
        </Select>
      </Field>
    </Stack>
  )
}

export function SelectStates() {
  const [code, setCode] = useState('')
  return (
    <Stack maxWidth="3xl">
      <Grid span={{ md: 4, lg: 6 }}>
        <Field label="Status">
          <Select value="" onChange={() => undefined} placeholder="Choose a status">
            <option value="open">Open</option>
            <option value="closed">Closed</option>
          </Select>
        </Field>
        <Field label="Field code" hint="Type a code that is not in the list to use it.">
          <Select value={code} onChange={(e) => setCode(e.target.value)} placeholder="Choose a field" allowCustom={(typed) => `Use “${typed}”`}>
            <option value="amount">Amount</option>
            <option value="region">Region</option>
          </Select>
        </Field>
        <Field label="Owner">
          <Select value="ada" onChange={() => undefined}>
            <option value="ada" data-person="">Ada Lovelace</option>
            <option value="grace" data-person="">Grace Hopper</option>
          </Select>
        </Field>
        <Field label="Priority" error="Choose a priority.">
          <Select value="" onChange={() => undefined} aria-invalid>
            <option value="" data-placeholder>No priority</option>
            <option value="high">High</option>
          </Select>
        </Field>
        <Field label="Disabled">
          <Select value="eng" onChange={() => undefined} disabled>
            <option value="eng">Engineering</option>
          </Select>
        </Field>
      </Grid>
    </Stack>
  )
}

const PEOPLE = [
  { id: 1, label: 'Ada Lovelace', code: 'E-0101', person: {} },
  { id: 2, label: 'Grace Hopper', code: 'E-0102', person: {} },
  { id: 3, label: 'Alan Turing', code: 'E-0103', person: {} },
  { id: 4, label: 'Katherine Johnson', code: 'E-0104', person: {} },
]

export function MultiSelectField() {
  const [people, setPeople] = useState<number[]>([2])
  const [depts, setDepts] = useState<string[]>([])
  return (
    <Stack direction="row" gap={6} wrap align="start">
      <MultiSelect label="People" allLabel="Everyone" options={PEOPLE} value={people} onChange={setPeople} />
      <MultiSelect<string>
        label="Departments"
        allLabel="All departments"
        options={[{ id: 'eng', label: 'Engineering' }, { id: 'qa', label: 'QA' }, { id: 'design', label: 'Design' }]}
        value={depts}
        onChange={setDepts}
      />
    </Stack>
  )
}

export function MultiSelectCompact() {
  const [teams, setTeams] = useState<string[]>(['web', 'data'])
  return (
    <MultiSelect<string>
      label="Teams"
      allLabel="All teams"
      compact
      width="w-44"
      options={[{ id: 'web', label: 'Website', code: 'WEB' }, { id: 'data', label: 'Data platform', code: 'DATA' }, { id: 'ops', label: 'Operations', code: 'OPS' }]}
      value={teams}
      onChange={setTeams}
    />
  )
}

export function DateField() {
  const [day, setDay] = useState('2026-11-12')
  return (
    <Stack maxWidth="xs">
      <Field label="Day">
        <DateInput value={day} onChange={(e) => setDay(e.target.value)} />
      </Field>
    </Stack>
  )
}

export function DateFieldStates() {
  const [empty, setEmpty] = useState('')
  const [limited, setLimited] = useState('2026-11-12')
  return (
    <Stack maxWidth="3xl">
      <Grid span={{ md: 4, lg: 6 }}>
        <Field label="Empty">
          <DateInput value={empty} onChange={(e) => setEmpty(e.target.value)} placeholder="Pick a day" />
        </Field>
        <Field label="This month only" hint="Days outside 1–30 Nov 2026 cannot be picked.">
          <DateInput value={limited} onChange={(e) => setLimited(e.target.value)} min="2026-11-01" max="2026-11-30" />
        </Field>
        <Field label="Long format">
          <DateInput value={limited} onChange={(e) => setLimited(e.target.value)} displayFormat="EEEE d MMMM yyyy" />
        </Field>
      </Grid>
    </Stack>
  )
}

export function TimeField() {
  const [day, setDay] = useState('2026-11-12')
  const [time, setTime] = useState('09:30')
  return (
    <Stack maxWidth="sm">
      <Grid span={{ md: 6 }}>
        <Field label="Day">
          <DateInput value={day} onChange={(e) => setDay(e.target.value)} />
        </Field>
        <Field label="Starts at" hint="Pick an hour, then a minute, or type any time.">
          <TimeInput value={time} onChange={(e) => setTime(e.target.value)} />
        </Field>
      </Grid>
    </Stack>
  )
}

export function HourCycles() {
  const [cycle, setCycle] = useState<'24' | '12'>('24')
  const [start, setStart] = useState('14:30')
  const [opens, setOpens] = useState('08:00')
  const [shift, setShift] = useState({ from: '09:00', to: '17:30' })
  const [due, setDue] = useState('2026-11-20T17:00')
  const [window, setWindow] = useState({ from: '2027-01-01T03:00', to: '2027-01-04T12:00' })
  return (
    <Stack maxWidth="3xl">
      <Segmented size="sm" label="Hour cycle" value={cycle} onChange={setCycle} options={[{ value: '24', label: '24-hour' }, { value: '12', label: '12-hour' }]} />
      <HourCycleProvider hourCycle={cycle === '12' ? 12 : 24}>
        <Grid span={{ md: 6 }}>
          <Field label="Call starts">
            <TimeInput value={start} onChange={(e) => setStart(e.target.value)} />
          </Field>
          <Field label="Store opens">
            <TimeSegmentInput value={opens} onChange={(e) => setOpens(e.target.value)} step={15} aria-label="Store opens" />
          </Field>
          <Field label="Shift">
            <TimeRangeField from={shift.from} to={shift.to} onChange={(from, to) => setShift({ from, to })} aria-label="Shift" />
          </Field>
          <Field label="Order due">
            <DateTimeInput value={due} onChange={(e) => setDue(e.target.value)} />
          </Field>
          <Field label="Maintenance window">
            <DateTimeRangeField from={window.from} to={window.to} onChange={(from, to) => setWindow({ from, to })} aria-label="Maintenance window" />
          </Field>
        </Grid>
      </HourCycleProvider>
      <Text tone="subtle" size="sm">Stored values: {start} · {opens} · {shift.from}–{shift.to} · {due} · {window.from}–{window.to}</Text>
    </Stack>
  )
}

export function TimeFieldStates() {
  const [empty, setEmpty] = useState('')
  const [hours, setHours] = useState('10:00')
  const [quarter, setQuarter] = useState('11:45')
  return (
    <Stack maxWidth="3xl">
      <Grid span={{ md: 4, lg: 6 }}>
        <Field label="Empty">
          <TimeInput value={empty} onChange={(e) => setEmpty(e.target.value)} placeholder="Pick a slot" />
        </Field>
        <Field label="Working hours" hint="09:00 to 17:00; other hours are off.">
          <TimeInput value={hours} onChange={(e) => setHours(e.target.value)} min="09:00" max="17:00" />
        </Field>
        <Field label="Quarter hours" hint="Marks every 15 minutes.">
          <TimeInput value={quarter} onChange={(e) => setQuarter(e.target.value)} step={15} />
        </Field>
        <Field label="Disabled">
          <TimeInput value="12:00" onChange={() => undefined} disabled />
        </Field>
      </Grid>
    </Stack>
  )
}

export function TimeSeconds() {
  const [run, setRun] = useState('02:15:30')
  const [typed, setTyped] = useState('23:59:59')
  const [once, setOnce] = useState('2026-03-14T09:30:15')
  return (
    <Stack maxWidth="sm">
      <Grid span={{ md: 6 }}>
        <Field label="Job runs at">
          <TimeInput value={run} onChange={(e) => setRun(e.target.value)} seconds />
        </Field>
        <Field label="Cut-off">
          <TimeSegmentInput value={typed} onChange={(e) => setTyped(e.target.value)} seconds aria-label="Cut-off" />
        </Field>
        <Field label="Run once at">
          <DateTimeInput value={once} onChange={(e) => setOnce(e.target.value)} seconds />
        </Field>
      </Grid>
    </Stack>
  )
}

export function TimeSegments() {
  const [time, setTime] = useState('08:15')
  const [twelve, setTwelve] = useState('16:45')
  const [late, setLate] = useState('19:00')
  return (
    <Stack maxWidth="3xl">
      <Grid span={{ md: 4, lg: 6 }}>
        <Field label="Opens at">
          <TimeSegmentInput value={time} onChange={(e) => setTime(e.target.value)} step={15} aria-label="Opens at" />
        </Field>
        <Field label="Closes at, 12-hour">
          <TimeSegmentInput value={twelve} onChange={(e) => setTwelve(e.target.value)} step={15} hourCycle={12} aria-label="Closes at, 12-hour" />
        </Field>
        <Field label="Working hours" hint="Times outside 09:00–17:00 show as invalid.">
          <TimeSegmentInput value={late} onChange={(e) => setLate(e.target.value)} min="09:00" max="17:00" aria-label="Working hours" />
        </Field>
      </Grid>
    </Stack>
  )
}

export function TimeRange() {
  const [shift, setShift] = useState({ from: '09:00', to: '17:30' })
  const [delivery, setDelivery] = useState({ from: '', to: '' })
  return (
    <Stack maxWidth="sm">
      <Grid span={{ md: 6 }}>
        <Field label="Shift">
          <TimeRangeField from={shift.from} to={shift.to} onChange={(from, to) => setShift({ from, to })} aria-label="Shift" />
        </Field>
        <Field label="Delivery window, 12-hour" hint="Hour blocks between 8:00 AM and 6:00 PM.">
          <TimeRangeField from={delivery.from} to={delivery.to} onChange={(from, to) => setDelivery({ from, to })} min="08:00" max="18:00" step={60} hourCycle={12} aria-label="Delivery window, 12-hour" />
        </Field>
      </Grid>
    </Stack>
  )
}

export function DateTime() {
  const [due, setDue] = useState('2026-11-20T17:00')
  const [later, setLater] = useState('')
  return (
    <Stack maxWidth="sm">
      <Grid span={{ md: 6 }}>
        <Field label="Due">
          <DateTimeInput value={due} onChange={(e) => setDue(e.target.value)} />
        </Field>
        <Field label="Send at, 12-hour" hint="From 18 Nov 2026, 12:00 PM.">
          <DateTimeInput value={later} onChange={(e) => setLater(e.target.value)} min="2026-11-18T12:00" dateFormat="d MMM yyyy" hourCycle={12} />
        </Field>
      </Grid>
    </Stack>
  )
}

export function DateTimeRange() {
  const [window, setWindow] = useState({ from: '2027-01-01T03:00', to: '2027-01-04T12:00' })
  const [empty, setEmpty] = useState({ from: '', to: '' })
  return (
    <Stack maxWidth="sm">
      <Grid span={{ md: 6 }}>
        <Field label="Maintenance window, 12-hour">
          <DateTimeRangeField from={window.from} to={window.to} onChange={(from, to) => setWindow({ from, to })} hourCycle={12} aria-label="Maintenance window, 12-hour" />
        </Field>
        <Field label="Sale runs">
          <DateTimeRangeField from={empty.from} to={empty.to} onChange={(from, to) => setEmpty({ from, to })} step={15} aria-label="Sale runs" />
        </Field>
      </Grid>
    </Stack>
  )
}

export function DateRange() {
  const [range, setRange] = useState({ from: '2026-11-02', to: '2026-11-13' })
  return (
    <Stack maxWidth="xs">
      <Field label="Dates">
        <DateRangeField from={range.from} to={range.to} onChange={(from, to) => setRange({ from, to })} aria-label="Dates" />
      </Field>
    </Stack>
  )
}

export function DateRangeStates() {
  const [open, setOpen] = useState({ from: '2026-11-02', to: '' })
  const [locked, setLocked] = useState({ from: '2026-11-02', to: '2026-11-20' })
  const [empty, setEmpty] = useState({ from: '', to: '' })
  return (
    <Stack maxWidth="3xl">
      <Grid span={{ md: 4, lg: 6 }}>
        <Field label="Empty">
          <DateRangeField from={empty.from} to={empty.to} onChange={(from, to) => setEmpty({ from, to })} placeholder="Any dates" aria-label="Empty" />
        </Field>
        <Field label="Open end" hint="The end day can stay empty.">
          <DateRangeField from={open.from} to={open.to} onChange={(from, to) => setOpen({ from, to })} endOptional aria-label="Open end" />
        </Field>
        <Field label="Start locked" hint="Only the end day can change.">
          <DateRangeField from={locked.from} to={locked.to} onChange={(from, to) => setLocked({ from, to })} startLocked aria-label="Start locked" />
        </Field>
        <Field label="Disabled">
          <DateRangeField from="2026-11-02" to="2026-11-13" onChange={() => undefined} disabled aria-label="Disabled" />
        </Field>
      </Grid>
    </Stack>
  )
}

export function MonthField() {
  const [month, setMonth] = useState('2026-11')
  const [limited, setLimited] = useState('2026-11')
  return (
    <Stack direction="row" gap={4} wrap>
      <MonthPicker value={month} onChange={setMonth} variant="field">
        {monthLabel(month)}
      </MonthPicker>
      <MonthPicker value={limited} onChange={setLimited} min="2026-06" max="2026-12" variant="field">
        {monthLabel(limited)} (June to December only)
      </MonthPicker>
    </Stack>
  )
}

export function CheckBoxes() {
  const [rows, setRows] = useState([true, false, false])
  const all = rows.every(Boolean)
  const some = rows.some(Boolean)
  return (
    <Stack>
      <Stack as="label" direction="row">
        <CheckBox checked={all} indeterminate={some && !all} onChange={(next) => setRows(rows.map(() => next))} label="All rows" />
        <Text size="sm">All rows</Text>
      </Stack>
      {rows.map((on, i) => (
        <Stack key={i} as="label" direction="row" paddingX={6}>
          <CheckBox checked={on} onChange={(next) => setRows(rows.map((r, j) => (j === i ? next : r)))} label={`Row ${i + 1}`} />
          <Text size="sm">Row {i + 1}</Text>
        </Stack>
      ))}
    </Stack>
  )
}

export function CheckBoxStates() {
  return (
    <Stack direction="row" gap={6} wrap>
      <Stack direction="row"><CheckBox checked={false} onChange={() => undefined} label="Off" /><Text size="sm">Off</Text></Stack>
      <Stack direction="row"><CheckBox checked onChange={() => undefined} label="On" /><Text size="sm">On</Text></Stack>
      <Stack direction="row"><CheckBox checked={false} indeterminate onChange={() => undefined} label="Mixed" /><Text size="sm">Mixed</Text></Stack>
    </Stack>
  )
}

export function Switches() {
  const [on, setOn] = useState(true)
  return (
    <Stack>
      <Stack direction="row" gap={3}><Switch on={on} onChange={setOn} label="Email reminders" /><Text size="sm">Email reminders</Text></Stack>
      <Stack direction="row" gap={3}><Switch on={false} onChange={() => undefined} label="Off" /><Text size="sm">Off</Text></Stack>
      <Stack direction="row" gap={3}><Switch on onChange={() => undefined} label="On" /><Text size="sm">On</Text></Stack>
      <Stack direction="row" gap={3}><Switch on={false} onChange={() => undefined} label="Disabled, off" disabled /><Text size="sm" tone="subtle">Disabled, off</Text></Stack>
      <Stack direction="row" gap={3}><Switch on onChange={() => undefined} label="Disabled, on" disabled /><Text size="sm" tone="subtle">Disabled, on</Text></Stack>
    </Stack>
  )
}

export function ColorField() {
  const [color, setColor] = useState<string>(PRESET_COLORS[0])
  return <ColorInput label="Team color" value={color} onChange={setColor} hint="One of the presets or any color." />
}

export function FileField() {
  const [file, setFile] = useState<File | null>(null)
  return <FileInput accept=".xlsx,.csv" file={file} onChange={setFile} />
}

const CHOSEN = new File(['id,amount\n1,1200\n'], 'orders-november.csv', { type: 'text/csv' })

export function FileFieldStates() {
  const [file, setFile] = useState<File | null>(CHOSEN)
  return (
    <Stack maxWidth="3xl">
      <Grid span={{ md: 4, lg: 6 }}>
        <FileInput accept=".csv" file={file} onChange={setFile} />
        <FileInput accept=".xlsx,.csv" file={null} onChange={() => undefined} disabled />
      </Grid>
    </Stack>
  )
}
