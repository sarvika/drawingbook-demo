import { useState } from 'react'
import { ColorInput, Field, FileInput, Input, PRESET_COLORS, SearchInput, Select, Textarea, DateInput, MonthPicker, DateRangeField, MultiSelect, CheckBox, Switch, monthLabel } from '@sarvika/drawingbook'

export function TextInput() {
  const [name, setName] = useState('Website relaunch')
  return (
    <div className="grid max-w-xl gap-5">
      <Field label="Project name" hint="Shown on invoices and reports.">
        <Input value={name} onChange={(e) => setName(e.target.value)} />
      </Field>
      <Field label="Purchase order" optional>
        <Input placeholder="PO-2026-114" />
      </Field>
    </div>
  )
}

export function FieldStates() {
  return (
    <div className="grid max-w-3xl gap-5 sm:grid-cols-2">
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
    </div>
  )
}

export function TextareaField() {
  const [note, setNote] = useState('')
  return (
    <div className="grid max-w-3xl gap-5 sm:grid-cols-2">
      <Field label="Description" hint="A sentence or two.">
        <Textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="What the order is for" />
      </Field>
      <Field label="Reason" error="Say why the order was canceled.">
        <Textarea rows={3} defaultValue="" aria-invalid />
      </Field>
      <Field label="Disabled">
        <Textarea rows={3} value="Closed orders cannot be changed." disabled readOnly />
      </Field>
    </div>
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
    <div className="flex flex-wrap items-center justify-between gap-4">
      <SearchInput value={left} onChange={setLeft} placeholder="Search orders" grow="right" />
      <SearchInput value={right} onChange={setRight} placeholder="Search people" grow="left" count={{ shown: 2, total: 42 }} />
    </div>
  )
}

export function SelectField() {
  const [role, setRole] = useState('pm')
  return (
    <Field label="Role" className="max-w-xs">
      <Select value={role} onChange={(e) => setRole(e.target.value)}>
        <option value="employee">Employee</option>
        <option value="pm">Manager</option>
        <option value="admin">Admin</option>
      </Select>
    </Field>
  )
}

export function SelectGrouped() {
  const [team, setTeam] = useState('')
  return (
    <Field label="Team" hint="Grouped, searchable, with codes as hints." className="max-w-sm">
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
  )
}

export function SelectStates() {
  const [code, setCode] = useState('')
  return (
    <div className="grid max-w-3xl gap-5 sm:grid-cols-2">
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
    </div>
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
    <div className="flex flex-wrap gap-6">
      <MultiSelect label="People" allLabel="Everyone" options={PEOPLE} value={people} onChange={setPeople} />
      <MultiSelect<string>
        label="Departments"
        allLabel="All departments"
        options={[{ id: 'eng', label: 'Engineering' }, { id: 'qa', label: 'QA' }, { id: 'design', label: 'Design' }]}
        value={depts}
        onChange={setDepts}
      />
    </div>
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
    <Field label="Day" className="max-w-xs">
      <DateInput value={day} onChange={(e) => setDay(e.target.value)} />
    </Field>
  )
}

export function DateFieldStates() {
  const [empty, setEmpty] = useState('')
  const [limited, setLimited] = useState('2026-11-12')
  return (
    <div className="grid max-w-3xl gap-5 sm:grid-cols-2">
      <Field label="Empty">
        <DateInput value={empty} onChange={(e) => setEmpty(e.target.value)} placeholder="Pick a day" />
      </Field>
      <Field label="This month only" hint="Days outside 1–30 Nov 2026 cannot be picked.">
        <DateInput value={limited} onChange={(e) => setLimited(e.target.value)} min="2026-11-01" max="2026-11-30" />
      </Field>
      <Field label="Long format">
        <DateInput value={limited} onChange={(e) => setLimited(e.target.value)} displayFormat="EEEE d MMMM yyyy" />
      </Field>
    </div>
  )
}

export function DateRange() {
  const [range, setRange] = useState({ from: '2026-11-02', to: '2026-11-13' })
  return (
    <Field label="Dates" className="max-w-xs">
      <DateRangeField from={range.from} to={range.to} onChange={(from, to) => setRange({ from, to })} aria-label="Dates" />
    </Field>
  )
}

export function DateRangeStates() {
  const [open, setOpen] = useState({ from: '2026-11-02', to: '' })
  const [locked, setLocked] = useState({ from: '2026-11-02', to: '2026-11-20' })
  const [empty, setEmpty] = useState({ from: '', to: '' })
  return (
    <div className="grid max-w-3xl gap-5 sm:grid-cols-2">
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
    </div>
  )
}

export function MonthField() {
  const [month, setMonth] = useState('2026-11')
  const [limited, setLimited] = useState('2026-11')
  return (
    <div className="flex flex-wrap items-center gap-4">
      <MonthPicker value={month} onChange={setMonth} className="h-9 rounded-control px-3 text-left ring-1 ring-field">
        {monthLabel(month)}
      </MonthPicker>
      <MonthPicker value={limited} onChange={setLimited} min="2026-06" max="2026-12" className="h-9 rounded-control px-3 text-left ring-1 ring-field">
        {monthLabel(limited)} (June to December only)
      </MonthPicker>
    </div>
  )
}

export function CheckBoxes() {
  const [rows, setRows] = useState([true, false, false])
  const all = rows.every(Boolean)
  const some = rows.some(Boolean)
  return (
    <div className="flex flex-col gap-3">
      <label className="flex items-center gap-2 text-sm">
        <CheckBox checked={all} indeterminate={some && !all} onChange={(next) => setRows(rows.map(() => next))} label="All rows" />All rows
      </label>
      {rows.map((on, i) => (
        <label key={i} className="ml-6 flex items-center gap-2 text-sm">
          <CheckBox checked={on} onChange={(next) => setRows(rows.map((r, j) => (j === i ? next : r)))} label={`Row ${i + 1}`} />Row {i + 1}
        </label>
      ))}
    </div>
  )
}

export function CheckBoxStates() {
  return (
    <div className="flex flex-wrap items-center gap-6 text-sm">
      <span className="flex items-center gap-2"><CheckBox checked={false} onChange={() => undefined} label="Off" />Off</span>
      <span className="flex items-center gap-2"><CheckBox checked onChange={() => undefined} label="On" />On</span>
      <span className="flex items-center gap-2"><CheckBox checked={false} indeterminate onChange={() => undefined} label="Mixed" />Mixed</span>
    </div>
  )
}

export function Switches() {
  const [on, setOn] = useState(true)
  return (
    <div className="flex flex-col gap-3 text-sm">
      <span className="flex items-center gap-3"><Switch on={on} onChange={setOn} label="Email reminders" />Email reminders</span>
      <span className="flex items-center gap-3"><Switch on={false} onChange={() => undefined} label="Off" />Off</span>
      <span className="flex items-center gap-3"><Switch on onChange={() => undefined} label="On" />On</span>
      <span className="flex items-center gap-3 text-subtle"><Switch on={false} onChange={() => undefined} label="Disabled, off" disabled />Disabled, off</span>
      <span className="flex items-center gap-3 text-subtle"><Switch on onChange={() => undefined} label="Disabled, on" disabled />Disabled, on</span>
    </div>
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
    <div className="grid max-w-3xl gap-5 sm:grid-cols-2">
      <FileInput accept=".csv" file={file} onChange={setFile} />
      <FileInput accept=".xlsx,.csv" file={null} onChange={() => undefined} disabled />
    </div>
  )
}
