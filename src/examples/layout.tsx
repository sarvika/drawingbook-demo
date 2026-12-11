import { useState, type ReactNode } from 'react'
import { AspectRatio, Badge, BarList, Button, Card, Column, Field, Figure, Grid, IconButton, Input, Progress, Segmented, Select, Stack, Stat, StatArea, Switch, Textarea } from '@sarvika/drawingbook'
import { Check, Download, Ellipsis, Package, Pencil } from 'lucide-react'

const WIDTHS = [
  { value: '420px', label: 'Small' },
  { value: '700px', label: 'Medium' },
  { value: '100%', label: 'Large' },
]

/** The example's controls: the width of the area the grid sits in, and whether its columns show. */
function Area({ children }: { children: (showColumns: boolean) => ReactNode }) {
  const [width, setWidth] = useState('100%')
  const [show, setShow] = useState(true)
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-4">
        <Segmented size="sm" label="Area width" value={width} onChange={setWidth} options={WIDTHS} />
        <span className="flex items-center gap-2 text-sm text-muted"><Switch on={show} onChange={setShow} label="Show columns" />Show columns</span>
      </div>
      <div className="transition-[max-width] duration-300" style={{ maxWidth: width }}>{children(show)}</div>
    </div>
  )
}

const Cell = ({ children }: { children: ReactNode }) => (
  <div className="rounded-control bg-surface px-3 py-2 text-sm text-ink-2 shadow-card">{children}</div>
)

export function GridSpans() {
  return (
    <Area>
      {(show) => (
        <Grid showColumns={show}>
          <Column><Cell>Full width</Cell></Column>
          <Column span={{ md: 4, lg: 5 }}><Cell>{'span={{ md: 4, lg: 5 }}'}</Cell></Column>
          <Column span={{ md: 4, lg: 7 }}><Cell>{'span={{ md: 4, lg: 7 }}'}</Cell></Column>
          <Column span={{ sm: 2, lg: 3 }}><Cell>{'sm: 2, lg: 3'}</Cell></Column>
          <Column span={{ sm: 2, lg: 3 }}><Cell>{'sm: 2, lg: 3'}</Cell></Column>
          <Column span={{ sm: 2, lg: 3 }}><Cell>{'sm: 2, lg: 3'}</Cell></Column>
          <Column span={{ sm: 2, lg: 3 }}><Cell>{'sm: 2, lg: 3'}</Cell></Column>
          <Column span={{ md: 6, lg: 8 }} offset={{ md: 1, lg: 2 }}><Cell>{'span 8, offset 2'}</Cell></Column>
          <Column span={4} hide={['sm', 'md']}><Cell>{'Only at lg'}</Cell></Column>
        </Grid>
      )}
    </Area>
  )
}

export function GridDashboard() {
  return (
    <Grid>
      <Column>
        <Card title="Good morning, Ada" note="3 orders need a reply today" />
      </Column>
      <Column span={{ md: 4, lg: 5 }}>
        <Stat label="Revenue" value="$48,200" note="This month" delta="+6% on last month" bottom={<StatArea data={[4, 7, 6, 9, 8, 11, 10, 13]} />} />
        <Card title="Revenue by region">
          <BarList items={[{ key: 'n', name: 'North', value: 18400 }, { key: 's', name: 'South', value: 12100 }, { key: 'w', name: 'West', value: 9800 }]} total={40300} unit="$" />
        </Card>
      </Column>
      <Column span={{ md: 4, lg: 7 }}>
        <Card title="Orders this week" note="42 of 60 shipped">
          <Progress value={0.7} label="Shipped" />
        </Card>
        <Card title="Teams">
          <p className="text-sm text-muted">Website, Mobile and Support each closed more tasks than last week.</p>
        </Card>
      </Column>
    </Grid>
  )
}

export function GridNesting() {
  return (
    <Grid showColumns>
      <Column span={{ md: 8, lg: 7 }}>
        <Grid>
          <Column span={{ md: 4, lg: 4 }}><Field label="Customer"><Input defaultValue="Northwind" /></Field></Column>
          <Column span={{ md: 4, lg: 3 }}><Field label="Order"><Input defaultValue="1042" /></Field></Column>
          <Column span={{ md: 4, lg: 4 }}>
            <Field label="Team">
              <Select value="web" onChange={() => undefined}><option value="web">Website</option><option value="mob">Mobile</option></Select>
            </Field>
          </Column>
          <Column span={{ md: 4, lg: 3 }}><Field label="Amount"><Input defaultValue="$1,240" /></Field></Column>
          <Column><Field label="Notes"><Textarea rows={3} /></Field></Column>
          <Column><div><Button variant="primary">Save order</Button></div></Column>
        </Grid>
      </Column>
      <Column span={{ md: 8, lg: 5 }}>
        <Card title="Summary"><Figure value="$1,240" /></Card>
      </Column>
    </Grid>
  )
}

export function GridNarrow() {
  return (
    <Grid>
      <Column span={{ md: 4, lg: 4 }}><Card title="Open tasks"><Figure value="18" /></Card></Column>
      <Column span={{ md: 4, lg: 4 }}><Card title="Done this week"><Figure value="42" /></Card></Column>
      <Column span={{ md: 8, lg: 4 }}><Card title="Score"><Figure value="91" unit="%" /></Card></Column>
    </Grid>
  )
}

export function GridWide() {
  return (
    <Grid mode="wide">
      <Column span={{ md: 4, lg: 6 }}><Field label="First name"><Input /></Field></Column>
      <Column span={{ md: 4, lg: 6 }}><Field label="Last name"><Input /></Field></Column>
      <Column span={{ md: 4, lg: 6 }}><Field label="Email"><Input type="email" /></Field></Column>
      <Column span={{ md: 4, lg: 6 }}><Field label="Role"><Input /></Field></Column>
    </Grid>
  )
}

export function GridCondensed() {
  const tiles = [['Orders', '1,204'], ['Revenue', '$48.2k'], ['Returns', '2.1%'], ['Score', '91']]
  return (
    <Grid mode="condensed">
      {tiles.map(([label, value]) => (
        <Column key={label} span={{ sm: 2, md: 4, lg: 3 }}>
          <div className="flex flex-col gap-1">
            <span className="text-xs text-subtle">{label}</span>
            <Figure value={value} />
          </div>
        </Column>
      ))}
    </Grid>
  )
}

export function AspectRatios() {
  return (
    <Grid>
      {(['1:1', '4:3', '16:9'] as const).map((ratio) => (
        <Column key={ratio} span={{ md: 4, lg: 4 }}>
          <AspectRatio ratio={ratio}>
            <div className="grid place-items-center rounded-float bg-accent-soft text-sm font-medium text-accent-ink">{ratio}</div>
          </AspectRatio>
        </Column>
      ))}
    </Grid>
  )
}

export function StackDirections() {
  return (
    <Stack gap={6}>
      <Stack>
        <Field label="Name"><Input defaultValue="Northwind" /></Field>
        <Field label="Email"><Input defaultValue="orders@northwind.example" /></Field>
      </Stack>
      <Stack direction="row">
        <Button size="sm">Cancel</Button>
        <Button size="sm" variant="primary">Save</Button>
        <Button><Download className="size-4" aria-hidden />Export</Button>
      </Stack>
    </Stack>
  )
}

export function StackTitleRow() {
  return (
    <Card>
      <Stack direction="row" justify="between">
        <Stack direction="row">
          <Package className="size-4 text-subtle" aria-hidden />
          <span className="text-base font-semibold text-ink">Order 1042</span>
          <Badge tone="green" icon={Check}>Paid</Badge>
        </Stack>
        <Stack direction="row" gap={1}>
          <IconButton label="Edit order"><Pencil className="size-4" /></IconButton>
          <IconButton label="More actions"><Ellipsis className="size-4" /></IconButton>
        </Stack>
      </Stack>
    </Card>
  )
}

export function StackDividers() {
  return (
    <Stack gap={6}>
      <Stack direction="row" gap={3} divider>
        <span className="text-sm text-ink-2">12 items</span>
        <span className="text-sm text-ink-2">2 parcels</span>
        <span className="text-sm text-ink-2">$1,240.00</span>
      </Stack>
      <Card>
        <Stack divider>
          <span className="text-sm text-ink-2">Website team</span>
          <span className="text-sm text-ink-2">Sales team</span>
          <span className="text-sm text-ink-2">Support team</span>
        </Stack>
      </Card>
    </Stack>
  )
}
