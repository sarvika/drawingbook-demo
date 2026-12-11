import { useState, type ReactNode } from 'react'
import { AspectRatio, Badge, ListButton, BarList, Button, Card, Column, Field, Figure, Grid, Heading, Icon, IconButton, Input, Progress, Segmented, Select, Stack, Stat, StatArea, Surface, Switch, Text, Textarea } from '@sarvika/drawingbook'
import { Check, Download, Ellipsis, Package, Pencil, Plus } from 'lucide-react'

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
    <Stack gap={4}>
      <Stack direction="row" wrap gap={4}>
        <Segmented size="sm" label="Area width" value={width} onChange={setWidth} options={WIDTHS} />
        <Stack direction="row"><Switch on={show} onChange={setShow} label="Show columns" /><Text size="sm" tone="muted">Show columns</Text></Stack>
      </Stack>
      <Stack maxWidth={width}>{children(show)}</Stack>
    </Stack>
  )
}

const Cell = ({ children }: { children: ReactNode }) => (
  <Surface radius="control" padding={2}><Text size="sm" tone="ink-2">{children}</Text></Surface>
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
          <Text as="p" size="sm" tone="muted">Website, Mobile and Support each closed more tasks than last week.</Text>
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
          <Stack gap={1}>
            <Text size="xs" tone="subtle">{label}</Text>
            <Figure value={value} />
          </Stack>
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
            <Surface tone="accent" elevation="none" align="center" justify="center"><Text size="sm" weight="medium">{ratio}</Text></Surface>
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
        <Button icon={Download}>Export</Button>
      </Stack>
    </Stack>
  )
}

export function StackTitleRow() {
  return (
    <Card>
      <Stack direction="row" justify="between">
        <Stack direction="row">
          <Icon icon={Package} tone="subtle" />
          <Heading level={2}>Order 1042</Heading>
          <Badge tone="green" icon={Check}>Paid</Badge>
        </Stack>
        <Stack direction="row" gap={1}>
          <IconButton label="Edit order" icon={Pencil} />
          <IconButton label="More actions" icon={Ellipsis} />
        </Stack>
      </Stack>
    </Card>
  )
}

export function StackDividers() {
  return (
    <Stack gap={6}>
      <Stack direction="row" gap={3} divider>
        <Text size="sm" tone="ink-2">12 items</Text>
        <Text size="sm" tone="ink-2">2 parcels</Text>
        <Text size="sm" tone="ink-2">$1,240.00</Text>
      </Stack>
      <Card>
        <Stack divider>
          <Text size="sm" tone="ink-2">Website team</Text>
          <Text size="sm" tone="ink-2">Sales team</Text>
          <Text size="sm" tone="ink-2">Support team</Text>
        </Stack>
      </Card>
    </Stack>
  )
}

const VIEWS = [
  { id: 'open', title: 'Open orders', count: '24' },
  { id: 'late', title: 'Late orders', count: '3' },
  { id: 'done', title: 'Shipped this week', count: '61' },
]

export function SurfaceFrame() {
  const [view, setView] = useState('open')
  const current = VIEWS.find((v) => v.id === view)!
  return (
    <Surface direction="row" height={320} divider>
      <Surface as="nav" aria-label="Views" tone="panel" elevation="none" radius="none" width={220} padding={2} gap={2}>
        <Button icon={Plus}>New view</Button>
        <Stack as="ul" gap={0.5} scroll>
          {VIEWS.map((v) => <li key={v.id}><ListButton current={v.id === view} detail={v.count} onClick={() => setView(v.id)}>{v.title}</ListButton></li>)}
        </Stack>
      </Surface>
      <Stack grow padding={5}>
        <Heading level={2}>{current.title}</Heading>
        <Text size="sm" tone="muted">{current.count} orders in this view.</Text>
      </Stack>
    </Surface>
  )
}

export function SurfaceResizable() {
  const [view, setView] = useState('open')
  const current = VIEWS.find((v) => v.id === view)!
  return (
    <Surface direction="row" height={360} resizable defaultSizes={[30, 70]}>
      <Surface as="nav" aria-label="Views" tone="panel" elevation="none" radius="none" padding={2} gap={2}>
        <Stack as="ul" gap={0.5} scroll>
          {VIEWS.map((v) => <li key={v.id}><ListButton current={v.id === view} detail={v.count} onClick={() => setView(v.id)}>{v.title}</ListButton></li>)}
        </Stack>
      </Surface>
      <Surface elevation="none" radius="none" resizable defaultSizes={[2, 1]}>
        <Stack padding={5} scroll>
          <Heading level={2}>{current.title}</Heading>
          <Text size="sm" tone="muted">{current.count} orders in this view.</Text>
        </Stack>
        <Stack padding={5} gap={1} scroll>
          <Text size="sm" weight="medium">Notes</Text>
          <Text size="sm" tone="muted">Drag a handle, or focus it and use the arrow keys. Double-click returns it to the start.</Text>
        </Stack>
      </Surface>
    </Surface>
  )
}

export function SurfaceTones() {
  return (
    <Grid span={{ md: 4, lg: 3 }}>
      {(['surface', 'panel', 'tonal', 'accent', 'ok', 'warn'] as const).map((tone) => (
        <Surface key={tone} tone={tone} elevation={tone === 'surface' ? 'card' : 'none'} outline={tone !== 'surface'} padding={4} gap={1}>
          <Text size="sm" weight="medium">{tone}</Text>
          <Text size="xs">tone="{tone}"</Text>
        </Surface>
      ))}
    </Grid>
  )
}
