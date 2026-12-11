import { useState } from 'react'
import { Ellipsis } from 'lucide-react'
import { BoardColumn, Grid, LIST, MenuButton, SortableItem, SortableList, Stack, Text, TileCard, Tiles, applyMove, moveItem, useSortable, useTileGrid, type MenuItem, type Tile } from '@sarvika/drawingbook'

const STEPS: Record<string, string> = {
  price: 'Confirm the price list',
  form: 'Update the order form',
  email: 'Email the account managers',
  help: 'Publish the help article',
}

export function ReorderList() {
  const [ids, setIds] = useState(Object.keys(STEPS))
  const s = useSortable({ items: ids, name: (id) => STEPS[id]!, onMove: (m) => setIds((l) => moveItem(l, m.from.index, m.to.index)) })
  const moves = (id: string, i: number): MenuItem[] => [
    ...(i > 0 ? [{ label: 'Move up', onSelect: () => s.moveTo(id, { group: LIST, index: i - 1 }) }] : []),
    ...(i < ids.length - 1 ? [{ label: 'Move down', onSelect: () => s.moveTo(id, { group: LIST, index: i + 1 }) }] : []),
  ]
  return (
    <Stack maxWidth="md">
      <SortableList sortable={s} as="ol" label="Release steps">
        {ids.map((id, i) => (
          <SortableItem key={id} sortable={s} id={id} actions={<MenuButton iconOnly icon={Ellipsis} variant="ghost" size="sm" label={`Move ${STEPS[id]}`} items={moves(id, i)} />}>
            {STEPS[id]}
          </SortableItem>
        ))}
      </SortableList>
    </Stack>
  )
}

const TASKS: Record<string, string> = { t1: 'Renew the support contract', t2: 'Review Q3 revenue', t3: 'Plan the team offsite', t4: 'Close order 1042', t5: 'Update the price list' }
const COLUMNS: Record<string, string> = { todo: 'To do', doing: 'Doing', done: 'Done' }
const LIMIT = 2

export function TaskBoard() {
  const [groups, setGroups] = useState<Record<string, string[]>>({ todo: ['t1', 't2', 't3'], doing: ['t4'], done: ['t5'] })
  const s = useSortable({
    groups,
    name: (id) => TASKS[id]!,
    groupName: (g) => COLUMNS[g]!,
    // Doing takes at most two tasks.
    canMove: (m) => m.to.group !== 'doing' || m.from.group === 'doing' || groups.doing!.length < LIMIT,
    onMove: (m) => setGroups((g) => applyMove(g, m)),
  })
  const moves = (id: string, from: string): MenuItem[] =>
    Object.keys(COLUMNS).filter((g) => g !== from).map((g) => ({ label: `Move to ${COLUMNS[g]}`, onSelect: () => s.moveTo(id, { group: g, index: groups[g]!.length }) }))
  return (
    <Grid span={4}>
      {Object.entries(groups).map(([g, ids]) => (
        <BoardColumn key={g} label={COLUMNS[g]} title={<>{COLUMNS[g]} · {ids.length}{g === 'doing' && ` of ${LIMIT}`}</>}>
          <SortableList sortable={s} group={g} empty="No tasks">
            {ids.map((id) => (
              <SortableItem key={id} sortable={s} id={id} size="sm" actions={<MenuButton iconOnly icon={Ellipsis} variant="ghost" size="sm" label={`Move ${TASKS[id]}`} items={moves(id, g)} />}>
                {TASKS[id]}
              </SortableItem>
            ))}
          </SortableList>
        </BoardColumn>
      ))}
    </Grid>
  )
}

const WIDGETS: Record<string, { title: string; value: string }> = {
  revenue: { title: 'Revenue', value: '$48.2k' },
  orders: { title: 'Orders', value: '1,204' },
  score: { title: 'Customer score', value: '92%' },
  tasks: { title: 'Open tasks', value: '37 tasks' },
}

export function TileLayout() {
  const [tiles, setTiles] = useState<Tile[]>([
    { id: 'revenue', x: 0, y: 0, w: 2, h: 2 },
    { id: 'orders', x: 2, y: 0, w: 2, h: 1 },
    { id: 'score', x: 2, y: 1, w: 1, h: 1 },
    { id: 'tasks', x: 3, y: 1, w: 1, h: 1, maxH: 2 },
  ])
  const grid = useTileGrid({ tiles, columns: 4, rowHeight: 96, gap: 12, onChange: setTiles, name: (id) => WIDGETS[id]!.title })
  return (
    <Tiles grid={grid}>
      {tiles.map((t) => (
        <TileCard key={t.id} grid={grid} id={t.id} title={WIDGETS[t.id]!.title}>
          <Text as="p" size="2xl" weight="semibold" tone="ink" tabular>{WIDGETS[t.id]!.value}</Text>
        </TileCard>
      ))}
    </Tiles>
  )
}
