import { useState } from 'react'
import { Ellipsis } from 'lucide-react'
import { DragHandle, LIST, MenuButton, ResizeHandle, SORTABLE_GROUP, SORTABLE_ITEM, TILE, TILE_PLACEHOLDER, applyMove, cx, moveItem, useSortable, useTileGrid, type MenuItem, type Tile } from '@sarvika/drawingbook'

const STEPS: Record<string, string> = {
  price: 'Confirm the price list',
  form: 'Update the order form',
  email: 'Email the account managers',
  help: 'Publish the help article',
}

export function SortableList() {
  const [ids, setIds] = useState(Object.keys(STEPS))
  const s = useSortable({ items: ids, name: (id) => STEPS[id]!, onMove: (m) => setIds((l) => moveItem(l, m.from.index, m.to.index)) })
  const moves = (id: string, i: number): MenuItem[] => [
    ...(i > 0 ? [{ label: 'Move up', onSelect: () => s.moveTo(id, { group: LIST, index: i - 1 }) }] : []),
    ...(i < ids.length - 1 ? [{ label: 'Move down', onSelect: () => s.moveTo(id, { group: LIST, index: i + 1 }) }] : []),
  ]
  return (
    <ol {...s.listProps()} aria-label="Release steps" className="flex max-w-md flex-col gap-1.5">
      {ids.map((id, i) => (
        <li key={id} {...s.itemProps(id)} className={cx(SORTABLE_ITEM, 'flex h-11 items-center gap-2 rounded-item bg-surface px-1.5 text-sm text-ink shadow-card')}>
          <DragHandle {...s.handleProps(id)} />
          <span className="flex-1">{STEPS[id]}</span>
          <MenuButton iconOnly icon={Ellipsis} variant="ghost" size="sm" label={`Move ${STEPS[id]}`} items={moves(id, i)} />
        </li>
      ))}
    </ol>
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
    <div className="grid grid-cols-3 gap-3">
      {Object.entries(groups).map(([g, ids]) => (
        <section key={g} aria-label={COLUMNS[g]} className="flex flex-col gap-2 rounded-float bg-line-soft p-2">
          <h3 className="px-1.5 pt-1 text-xs font-medium text-subtle">
            {COLUMNS[g]} · {ids.length}{g === 'doing' && ` of ${LIMIT}`}
          </h3>
          <ul {...s.groupProps(g)} className={cx(SORTABLE_GROUP, 'flex min-h-24 flex-col gap-1.5 rounded-item')}>
            {ids.map((id) => (
              <li key={id} {...s.itemProps(id)} className={cx(SORTABLE_ITEM, 'flex items-start gap-1 rounded-item bg-surface p-1.5 text-sm text-ink shadow-card')}>
                <DragHandle size="sm" {...s.handleProps(id)} />
                <span className="flex-1 py-0.5">{TASKS[id]}</span>
                <MenuButton iconOnly icon={Ellipsis} variant="ghost" size="sm" label={`Move ${TASKS[id]}`} items={moves(id, g)} />
              </li>
            ))}
            {ids.length === 0 && <li className="grid flex-1 place-items-center text-xs text-faint">No tasks</li>}
          </ul>
        </section>
      ))}
    </div>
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
    <div {...grid.gridProps()}>
      {tiles.map((t) => (
        <section key={t.id} {...grid.tileProps(t.id)} className={cx(TILE, 'flex flex-col rounded-float bg-surface p-3 shadow-card')}>
          <div className="flex items-center gap-1">
            <h3 className="flex-1 text-xs font-medium text-subtle">{WIDGETS[t.id]!.title}</h3>
            <DragHandle size="sm" {...grid.moveHandleProps(t.id)} />
          </div>
          <p className="mt-auto text-2xl font-semibold text-ink tabular-nums">{WIDGETS[t.id]!.value}</p>
          <ResizeHandle {...grid.resizeHandleProps(t.id)} />
        </section>
      ))}
      {grid.placeholder && <div {...grid.placeholder} className={TILE_PLACEHOLDER} />}
    </div>
  )
}
