import { useState } from 'react'
import { ArrowRight, Copy, Download, Pencil, Plus, RefreshCw, Settings, Trash2, Upload } from 'lucide-react'
import { ArrowLink, Button, ButtonAnchor, ButtonLink, IconButton, Kbd, MenuButton, Stack, Text, TextAnchor, TextLink, confirmThen, toast } from '@sarvika/drawingbook'

export function ButtonVariants() {
  return (
    <Stack direction="row" gap={3} wrap>
      <Button variant="primary">Save</Button>
      <Button>Cancel</Button>
      <Button variant="accent">Review</Button>
      <Button variant="ghost">Skip</Button>
      <Button variant="danger">Remove</Button>
      <Button variant="danger-solid">Delete</Button>
    </Stack>
  )
}

const VARIANTS = ['primary', 'secondary', 'accent', 'ghost', 'danger', 'danger-solid'] as const

export function ButtonSizes() {
  return (
    <Stack>
      {VARIANTS.map((variant) => (
        <Stack key={variant} direction="row" gap={6}>
          <Stack width={96}><Text mono size="xs" tone="muted">{variant}</Text></Stack>
          <Button variant={variant} size="sm">Button</Button>
          <Button variant={variant} size="md">Button</Button>
          <Button variant={variant} size="lg">Button</Button>
        </Stack>
      ))}
      <Text size="xs" tone="subtle">Heights: sm 28px · md 32px · lg 40px</Text>
    </Stack>
  )
}

export function ButtonDisabled() {
  return (
    <Stack direction="row" gap={3} wrap>
      {VARIANTS.map((variant) => <Button key={variant} variant={variant} disabled>{variant}</Button>)}
    </Stack>
  )
}

export function ButtonWithIcons() {
  return (
    <Stack direction="row" gap={3} wrap>
      <Button variant="primary" icon={Plus}>New order</Button>
      <Button icon={Download}>Export</Button>
      <Button icon={Upload}>Import</Button>
      <Button icon={RefreshCw}>Sync</Button>
      <Button variant="ghost" icon={Settings}>Settings</Button>
      <Button variant="danger" icon={Trash2}>Delete</Button>
      <Button iconEnd={ArrowRight}>Next</Button>
    </Stack>
  )
}

export function ButtonLoadingAndDone() {
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const save = () => {
    setDone(false)
    setLoading(true)
    window.setTimeout(() => {
      setLoading(false)
      setDone(true)
    }, 1500)
  }
  return (
    <Stack direction="row" gap={3} wrap>
      <Button variant="primary" loading={loading} done={done} loadingLabel="Saving" onClick={save}>Save</Button>
      <Button loading={loading} done={done} loadingLabel="Saving" onClick={save}>Save a draft</Button>
      <Button variant="danger-solid" loading loadingLabel="Deleting">Delete</Button>
      <Button loading loadingLabel="Exporting">Export</Button>
    </Stack>
  )
}

export function IconButtons() {
  return (
    <Stack direction="row" gap={3} wrap>
      <IconButton label="Add" variant="primary" icon={Plus} />
      <IconButton label="Copy" variant="secondary" icon={Copy} />
      <IconButton label="Settings" variant="accent" icon={Settings} />
      <IconButton label="Edit" variant="ghost" icon={Pencil} />
      <IconButton label="Delete" variant="danger" icon={Trash2} />
      <IconButton label="Delete for good" variant="danger-solid" icon={Trash2} />
    </Stack>
  )
}

export function IconButtonSizesAndStates() {
  return (
    <Stack direction="row" gap={3} wrap>
      <IconButton label="Edit" size="sm" icon={Pencil} />
      <IconButton label="Edit" size="md" icon={Pencil} />
      <IconButton label="Edit" size="lg" icon={Pencil} />
      <IconButton label="Edit" disabled icon={Pencil} />
      <IconButton label="Syncing" loading loadingLabel="Syncing" icon={RefreshCw} />
    </Stack>
  )
}

export function Links() {
  return (
    <Stack>
      <Text size="base">A <TextLink to="/reports">link to a page</TextLink> and an <TextAnchor href="https://example.com" target="_blank" rel="noreferrer">outside link</TextAnchor> in a sentence.</Text>
      <ArrowLink to="/reports">See all reports</ArrowLink>
      <Stack direction="row" gap={3} wrap>
        <ButtonLink to="/reports">Open reports</ButtonLink>
        <ButtonLink to="/reports" variant="primary">New report</ButtonLink>
        <ButtonAnchor href="https://example.com" target="_blank" rel="noreferrer">Download</ButtonAnchor>
      </Stack>
    </Stack>
  )
}

export function ButtonLinkVariants() {
  return (
    <Stack>
      <Stack direction="row" gap={3} wrap>
        {VARIANTS.map((variant) => <ButtonLink key={variant} to="/reports" variant={variant}>{variant}</ButtonLink>)}
      </Stack>
      <Stack direction="row" gap={3} wrap>
        <ButtonLink to="/reports" size="sm">Small</ButtonLink>
        <ButtonLink to="/reports" size="md">Medium</ButtonLink>
        <ButtonLink to="/reports" size="lg">Large</ButtonLink>
        <ButtonLink to="/settings" square aria-label="Settings" icon={Settings} />
        <ButtonAnchor href="https://example.com" variant="ghost" size="sm" target="_blank" rel="noreferrer" icon={Download}>Download</ButtonAnchor>
      </Stack>
    </Stack>
  )
}

export function MenuButtons() {
  const [view, setView] = useState('week')
  return (
    <Stack direction="row" gap={3} wrap>
      <MenuButton
        label="Export"
        icon={Download}
        items={[
          { heading: 'Format' },
          { label: 'Excel workbook', onSelect: () => toast.success('Excel export started') },
          { label: 'CSV file', onSelect: () => toast.success('CSV export started') },
        ]}
      />
      <MenuButton
        label={`View: ${view}`}
        items={[
          { label: 'Day', onSelect: () => setView('day'), checked: view === 'day' },
          { label: 'Week', onSelect: () => setView('week'), checked: view === 'week' },
          { label: 'Month', onSelect: () => setView('month'), checked: view === 'month' },
        ]}
      />
      <MenuButton label="More actions" icon={Settings} iconOnly items={[{ label: 'Rename', icon: Pencil, onSelect: () => undefined }, { label: 'Duplicate', icon: Copy, onSelect: () => undefined }]} />
    </Stack>
  )
}

export function MenuButtonVariants() {
  const items = [{ label: 'Rename', icon: Pencil, onSelect: () => undefined }]
  return (
    <Stack>
      <Stack direction="row" gap={3} wrap>
        <MenuButton variant="primary" label="Primary" items={items} />
        <MenuButton variant="secondary" label="Secondary" items={items} />
        <MenuButton variant="accent" label="Accent" items={items} />
        <MenuButton variant="ghost" label="Ghost" items={items} />
        <MenuButton variant="danger" label="Danger" items={items} />
      </Stack>
      <Stack direction="row" gap={3} wrap>
        <MenuButton size="sm" label="Small" items={items} />
        <MenuButton size="md" label="Medium" items={items} />
        <MenuButton size="lg" label="Large" items={items} />
        <MenuButton size="sm" label="More actions" icon={Settings} iconOnly items={items} />
      </Stack>
    </Stack>
  )
}

export function MenuItemKinds() {
  return (
    <MenuButton
      label="Every item kind"
      items={[
        { heading: 'Actions' },
        { label: 'Duplicate', icon: Copy, onSelect: () => toast('Duplicated') },
        { label: 'Chosen option', onSelect: () => undefined, checked: true },
        { label: 'Other option', onSelect: () => undefined, checked: false },
        { heading: 'Links' },
        { label: 'Open settings', icon: Settings, to: '/settings' },
        { label: 'Download the file', icon: Download, href: '/orders.csv', download: true },
      ]}
    />
  )
}

export function ConfirmDialog() {
  return (
    <Stack direction="row" gap={3} wrap>
      <Button
        variant="danger"
        onClick={() => confirmThen({ title: 'Delete this invoice?', message: 'Invoice INV-1042 for $1,200 will be removed.', confirmLabel: 'Delete' }, () => toast.success('Invoice deleted'))}
        icon={Trash2}
      >
        Delete invoice
      </Button>
      <Button
        onClick={() => confirmThen({ title: 'Stop the sync?', message: 'Records already copied stay where they are.', confirmLabel: 'Stop sync', tone: 'default' }, () => toast('Sync stopped'))}
      >
        Stop sync
      </Button>
    </Stack>
  )
}

export function KeyHints() {
  return (
    <Text as="p" size="sm" tone="muted">
      Search with <Kbd>⌘</Kbd><Kbd>K</Kbd>, focus a field with <Kbd>/</Kbd>, close with <Kbd>Esc</Kbd>.
    </Text>
  )
}
