import { useMemo, useState } from 'react'
import { Download, Pencil, UserPlus, UserX } from 'lucide-react'
import { Avatar, Badge, Button, Empty, Segmented, Table, Td, Tr, DataTable, type DataColumn, toast } from 'drawingbook-react'

interface Row {
  id: number
  name: string
  code: string
  role: 'Admin' | 'Manager' | 'Member'
  dept: string
  orders: number
}

const FIRST = ['Ada', 'Grace', 'Alan', 'Katherine', 'Edsger', 'Barbara', 'Donald', 'Margaret', 'Linus', 'Frances', 'Ken', 'Radia']
const LAST = ['Lovelace', 'Hopper', 'Turing', 'Johnson', 'Dijkstra', 'Liskov', 'Knuth', 'Hamilton', 'Torvalds', 'Allen']
const DEPTS = ['Engineering', 'Sales', 'Finance', 'Design']
const ROWS: Row[] = Array.from({ length: 120 }, (_, i) => ({
  id: i + 1,
  name: `${FIRST[i % FIRST.length]} ${LAST[(i * 7) % LAST.length]}`,
  code: `E-${String(100 + i).padStart(4, '0')}`,
  role: i % 23 === 0 ? 'Admin' : i % 7 === 0 ? 'Manager' : 'Member',
  dept: DEPTS[(i * 3) % DEPTS.length] as string,
  orders: 12 + ((i * 37) % 70),
}))
const TONE = { Admin: 'amber', Manager: 'indigo', Member: 'gray' } as const

export function SimpleTable() {
  const [sort, setSort] = useState<{ col: string; dir: 1 | -1 } | null>({ col: 'orders', dir: -1 })
  const rows = useMemo(() => {
    const list = ROWS.slice(0, 6)
    if (!sort) return list
    return [...list].sort((a, b) => (sort.col === 'name' ? a.name.localeCompare(b.name) : a.orders - b.orders) * sort.dir)
  }, [sort])
  const onSort = (col: string) => setSort((s) => (s?.col === col ? { col, dir: s.dir === 1 ? -1 : 1 } : { col, dir: 1 }))
  return (
    <Table columns={[{ label: 'Person', sortKey: 'name' }, { label: 'Department' }, { label: 'Orders', align: 'right', sortKey: 'orders' }]} sort={sort} onSort={onSort} minWidth={480}>
      {rows.map((r) => (
        <Tr key={r.id}>
          <Td>{r.name}</Td>
          <Td className="text-muted">{r.dept}</Td>
          <Td className="text-right tabular">{r.orders}</Td>
        </Tr>
      ))}
    </Table>
  )
}

export function TableVariants() {
  const rows = ROWS.slice(0, 60)
  return (
    <Table columns={[{ label: 'Person', className: 'w-1/2' }, { label: 'Code', className: 'w-1/4' }, { label: 'Orders', align: 'right', className: 'w-1/4' }]} fixed lazy={10} minWidth={480}>
      {rows.map((r) => (
        <Tr key={r.id}>
          <Td className="truncate">{r.name}</Td>
          <Td className="font-mono text-xs">{r.code}</Td>
          <Td className="text-right tabular">{r.orders}</Td>
        </Tr>
      ))}
    </Table>
  )
}

const COLUMNS: DataColumn<Row>[] = [
  {
    key: 'person',
    header: 'Person',
    width: 240,
    sortValue: (r) => r.name,
    searchText: (r) => r.name,
    cell: (r) => <span className="flex items-center gap-2"><Avatar name={r.name} size={24} seed={r.id} /><span className="truncate font-medium">{r.name}</span></span>,
    total: (rows) => <span className="text-muted">{rows.length} people</span>,
  },
  { key: 'code', header: 'Code', width: 120, sortValue: (r) => r.code, searchText: (r) => r.code, cell: (r) => <span className="font-mono text-xs">{r.code}</span> },
  { key: 'role', header: 'Role', width: 170, sortValue: (r) => r.role, cell: (r) => <Badge tone={TONE[r.role]}>{r.role}</Badge> },
  { key: 'dept', header: 'Department', width: 160, main: false, sortValue: (r) => r.dept, searchText: (r) => r.dept, cell: (r) => r.dept },
  { key: 'orders', header: 'Orders', width: 110, align: 'right', sortValue: (r) => r.orders, cell: (r) => <span className="tabular">{r.orders}</span>, total: (rows) => rows.reduce((n, r) => n + r.orders, 0) },
]

export function FullDataTable() {
  const [q, setQ] = useState('')
  return (
    <DataTable<Row>
      label="People"
      columns={COLUMNS}
      rows={ROWS}
      rowId={(r) => r.id}
      search={{ value: q, onChange: setQ, searches: ['people', 'codes', 'departments'] }}
      columnsMenu
      density
      resizable
      reorderable
      selectable
      stickyFirst
      totals
      infinite={30}
      maxHeight={440}
      rowActions={(r) => <Button size="sm" variant="ghost" onClick={() => toast(`Edit ${r.name}`)}><Pencil className="size-3.5" aria-hidden />Edit</Button>}
      bulkActions={(selected, clear) => (
        <>
          <Button size="sm" onClick={() => { toast(`Exported ${selected.length}`); clear() }}><Download className="size-3.5" aria-hidden />Export</Button>
          <Button size="sm" variant="danger" onClick={() => { toast(`Deactivated ${selected.length}`); clear() }}><UserX className="size-3.5" aria-hidden />Deactivate</Button>
        </>
      )}
    />
  )
}

export function SmallDataTable() {
  return <DataTable<Row> label="Short list" columns={COLUMNS.filter((c) => c.main !== false)} rows={ROWS.slice(0, 5)} rowId={(r) => r.id} />
}

export function DataTableStates() {
  const [state, setState] = useState<'loading' | 'error' | 'empty' | 'empty-own'>('loading')
  const columns = COLUMNS.filter((c) => c.main !== false)
  return (
    <div className="flex flex-col gap-3">
      <Segmented
        size="sm"
        label="State"
        value={state}
        onChange={setState}
        options={[{ value: 'loading', label: 'Loading' }, { value: 'error', label: 'Error' }, { value: 'empty', label: 'No rows' }, { value: 'empty-own', label: 'Own empty state' }]}
      />
      <DataTable<Row>
        label="People"
        columns={columns}
        rows={state === 'error' ? ROWS.slice(0, 3) : []}
        rowId={(r) => r.id}
        loading={state === 'loading'}
        error={state === 'error' ? new Error('Could not load the newest rows.') : null}
        onRetry={() => toast('Trying again')}
        empty={state === 'empty-own' ? <Empty tone="accent" icon={UserPlus} title="No people yet" action={<Button variant="primary">Invite people</Button>} /> : undefined}
      />
    </div>
  )
}

const BY_DEPT = [...ROWS.slice(0, 24)].sort((a, b) => a.dept.localeCompare(b.dept) || a.name.localeCompare(b.name))

export function DataTableSections() {
  return (
    <DataTable<Row>
      label="People by department"
      columns={COLUMNS.filter((c) => c.key !== 'dept')}
      rows={BY_DEPT}
      rowId={(r) => r.id}
      sort={null}
      onSort={() => undefined}
      group={(r) => ({ key: r.dept, label: r.dept })}
      collapsibleSections
      sectionCount={(n) => `${n} people`}
      totals
      onRowClick={(r) => toast(`Open ${r.name}`)}
    />
  )
}

const UNDER: Record<number, Row[]> = { 1: ROWS.slice(40, 43), 3: ROWS.slice(50, 52) }

export function DataTableExpandable() {
  return (
    <DataTable<Row>
      label="Managers and their people"
      columns={COLUMNS.filter((c) => c.main !== false)}
      rows={ROWS.slice(0, 6)}
      rowId={(r) => r.id}
      expandable={{ rows: (r) => UNDER[r.id], label: (r) => `${r.name}'s people` }}
    />
  )
}
