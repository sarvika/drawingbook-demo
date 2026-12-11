import { useMemo, useState } from 'react'
import { Download, Pencil, UserPlus, UserX } from 'lucide-react'
import { Avatar, Badge, Button, Card, Empty, Segmented, Stack, Table, Td, Text, Th, Tr, DataTable, type DataColumn, toast } from '@sarvika/drawingbook'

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
          <Td><Text tone="muted">{r.dept}</Text></Td>
          <Td numeric>{r.orders}</Td>
        </Tr>
      ))}
    </Table>
  )
}

export function TableVariants() {
  const rows = ROWS.slice(0, 60)
  return (
    <Table columns={[{ label: 'Person', width: '50%' }, { label: 'Code', width: '25%' }, { label: 'Orders', align: 'right', width: '25%' }]} fixed lazy={10} minWidth={480}>
      {rows.map((r) => (
        <Tr key={r.id}>
          <Td><Text truncate>{r.name}</Text></Td>
          <Td><Text mono size="xs">{r.code}</Text></Td>
          <Td numeric>{r.orders}</Td>
        </Tr>
      ))}
    </Table>
  )
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const monthly = (r: Row, m: number) => (r.orders * (m + 3)) % 41

export function StickyTable() {
  const rows = ROWS.slice(0, 40)
  const columns = [{ label: 'Person', width: 224 }, ...MONTHS.map((m) => ({ label: m, align: 'right' as const }))]
  const totals = (
    <Tr>
      <Th>Total</Th>
      {MONTHS.map((m, i) => <Td key={m} numeric>{rows.reduce((n, r) => n + monthly(r, i), 0)}</Td>)}
    </Tr>
  )
  return (
    <Card flush>
      <Table columns={columns} minWidth={1100} pinFirst totals={totals} lazy={15} highlight={false}>
        {rows.map((r) => (
          <Tr key={r.id}>
            <Th>{r.name}</Th>
            {MONTHS.map((m, i) => <Td key={m} numeric>{monthly(r, i)}</Td>)}
          </Tr>
        ))}
      </Table>
    </Card>
  )
}

const COLUMNS: DataColumn<Row>[] = [
  {
    key: 'person',
    header: 'Person',
    width: 240,
    sortValue: (r) => r.name,
    searchText: (r) => r.name,
    cell: (r) => <Stack direction="row"><Avatar name={r.name} size={24} seed={r.id} /><Text truncate weight="medium">{r.name}</Text></Stack>,
    total: (rows) => <Text tone="muted">{rows.length} people</Text>,
  },
  { key: 'code', header: 'Code', width: 120, sortValue: (r) => r.code, searchText: (r) => r.code, cell: (r) => <Text mono size="xs">{r.code}</Text> },
  { key: 'role', header: 'Role', width: 170, sortValue: (r) => r.role, cell: (r) => <Badge tone={TONE[r.role]}>{r.role}</Badge> },
  { key: 'dept', header: 'Department', width: 160, main: false, sortValue: (r) => r.dept, searchText: (r) => r.dept, cell: (r) => r.dept },
  { key: 'orders', header: 'Orders', width: 110, align: 'right', sortValue: (r) => r.orders, cell: (r) => <Text tabular>{r.orders}</Text>, total: (rows) => rows.reduce((n, r) => n + r.orders, 0) },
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
      rowActions={(r) => <Button size="sm" variant="ghost" icon={Pencil} onClick={() => toast(`Edit ${r.name}`)}>Edit</Button>}
      bulkActions={(selected, clear) => (
        <>
          <Button size="sm" icon={Download} onClick={() => { toast(`Exported ${selected.length}`); clear() }}>Export</Button>
          <Button size="sm" variant="danger" icon={UserX} onClick={() => { toast(`Deactivated ${selected.length}`); clear() }}>Deactivate</Button>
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
    <Stack>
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
    </Stack>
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
