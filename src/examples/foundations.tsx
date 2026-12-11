import { Badge, Button, Card, Heading, Icon, IconButton, IconMark, Notice, Stack, Surface, Text } from '@sarvika/drawingbook'
import { Boxes, Check, Clock, Download, Ellipsis, FileSpreadsheet, Package, Sparkles, Trash2, TriangleAlert } from 'lucide-react'

export function ColorTokens() {
  return (
    <Surface maxWidth="md" padding={5} gap={3}>
      <Stack direction="row" justify="between">
        <Text size="base" weight="semibold" tone="ink">Order 1042</Text>
        <Badge tone="amber">Due soon</Badge>
      </Stack>
      <Text as="p" size="sm" tone="muted">Placed by the Website team. Payment of $1,240 is due on Friday.</Text>
      <Notice tone="warn" variant="soft" compact>Send a reminder before the due date.</Notice>
      <Stack direction="row">
        <Button variant="primary">Send reminder</Button>
        <Button>Open order</Button>
      </Stack>
    </Surface>
  )
}

export function TypeScale() {
  return (
    <Stack gap={1}>
      <Text size="xs" weight="medium" tone="subtle">Orders</Text>
      <Heading level={3} size="2xl">Order 1042</Heading>
      <Text as="p" tone="ink-2">Twelve items for the Website team, shipped in two parcels.</Text>
      <Text as="p" size="sm" tone="muted">Placed on March 3 · <Text mono>INV-1042</Text></Text>
      <Text size="3xl" weight="semibold" tone="ink" tabular>$1,240.00</Text>
    </Stack>
  )
}

export function TextTones() {
  return (
    <Stack gap={2}>
      <Text tone="ink">ink: titles and figures</Text>
      <Text tone="ink-2">ink-2: body text</Text>
      <Text tone="muted">muted: supporting text</Text>
      <Text tone="subtle">subtle: notes and labels</Text>
      <Text tone="faint">faint: placeholders and empty values</Text>
      <Stack direction="row" gap={4}>
        <Text tone="accent">accent</Text>
        <Text tone="ok">ok</Text>
        <Text tone="warn">warn</Text>
        <Text tone="bad">bad</Text>
      </Stack>
    </Stack>
  )
}

export function Headings() {
  return (
    <Stack gap={4}>
      <Heading level={1}>Orders</Heading>
      <Stack gap={1}>
        <Heading level={2}>Order 1042</Heading>
        <Text size="sm" tone="muted">Level 2: a card or section title, 14px</Text>
      </Stack>
      <Stack gap={1}>
        <Heading level={3}>Items</Heading>
        <Text size="sm" tone="muted">Level 3: a group inside a card, 13px</Text>
      </Stack>
      <Stack gap={1}>
        <Heading level={2} size="lg">Revenue by region</Heading>
        <Text size="sm" tone="muted">Level 2 at 16px: size changes the look, not the outline</Text>
      </Stack>
      <Stack direction="row" gap={3}>
        <Stack grow><Text truncate>Northwind Traders, Website team, order of twelve desks and four chairs for the new office</Text></Stack>
        <Text size="sm" tone="subtle">truncate</Text>
      </Stack>
    </Stack>
  )
}

export function Elevation() {
  return (
    <Surface tone="canvas" elevation="none" radius="none" direction="row" wrap align="start" gap={6} padding={4} clip={false}>
      <Surface width={176} padding={4}><Text size="sm" tone="ink-2">Card: rounded-float, shadow-card</Text></Surface>
      <Surface width={176} padding={3} radius="control" elevation="menu"><Text size="sm" tone="ink-2">Menu: rounded-control, shadow-menu</Text></Surface>
      <Surface width={176} padding={4} radius="control" elevation="dialog"><Text size="sm" tone="ink-2">Dialog: rounded-control, shadow-dialog</Text></Surface>
      <Surface tone="tonal" radius="chip" elevation="none" padding={1}><Text size="xs">Chip: rounded-chip</Text></Surface>
    </Surface>
  )
}

export function IconUse() {
  return (
    <Stack maxWidth="lg">
      <Card>
        <Stack gap={4}>
          <Stack direction="row" justify="between">
            <Stack direction="row">
              <Icon icon={Package} tone="subtle" strokeWidth={1.9} />
              <Heading level={2}>Order 1042</Heading>
              <Badge tone="green" icon={Check}>Paid</Badge>
            </Stack>
            <Stack direction="row" gap={1}>
              <IconButton label="Delete order" icon={Trash2} />
              <IconButton label="More actions" icon={Ellipsis} />
            </Stack>
          </Stack>
          <Stack direction="row" gap={1.5}>
            <Icon icon={Clock} size="sm" tone="subtle" />
            <Text size="sm" tone="muted">Ships on Friday</Text>
          </Stack>
          <Stack direction="row">
            <Button icon={Download}>Invoice</Button>
            <Button icon={Download}>Export</Button>
          </Stack>
        </Stack>
      </Card>
    </Stack>
  )
}

export function IconSizes() {
  return (
    <Stack direction="row" gap={6} align="end" wrap>
      {(['2xs', 'xs', 'sm', 'md', 'lg'] as const).map((size) => (
        <Stack key={size} align="center" gap={2}>
          <Icon icon={Package} size={size} tone="subtle" />
          <Text size="xs" tone="muted" mono>{size}</Text>
        </Stack>
      ))}
    </Stack>
  )
}

export function IconMarks() {
  return (
    <Stack direction="row" gap={4} wrap>
      <IconMark icon={Sparkles} />
      <IconMark icon={FileSpreadsheet} tone="ok" shape="square" />
      <IconMark icon={TriangleAlert} tone="warn" size={32} />
      <IconMark icon={Boxes} variant="solid" shape="square" size={32} />
      <IconMark icon={Package} tone="gray" size={40} />
    </Stack>
  )
}
