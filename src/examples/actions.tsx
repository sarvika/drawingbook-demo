import { Fragment, useState } from 'react'
import { ArrowRight, Copy, Download, Pencil, Plus, RefreshCw, Settings, Trash2, Upload } from 'lucide-react'
import { ArrowLink, Button, ButtonAnchor, ButtonLink, IconButton, Kbd, MenuButton, TextAnchor, TextLink, confirmThen, toast } from '@sarvika/drawingbook'

export function ButtonVariants() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button variant="primary">Save</Button>
      <Button>Cancel</Button>
      <Button variant="accent">Review</Button>
      <Button variant="ghost">Skip</Button>
      <Button variant="danger">Remove</Button>
      <Button variant="danger-solid">Delete</Button>
    </div>
  )
}

const VARIANTS = ['primary', 'secondary', 'accent', 'ghost', 'danger', 'danger-solid'] as const

export function ButtonSizes() {
  return (
    <div className="grid grid-cols-[auto_repeat(3,max-content)] items-center gap-x-6 gap-y-3 text-sm">
      <span />
      <span className="text-xs text-subtle">sm · 28px</span>
      <span className="text-xs text-subtle">md · 32px</span>
      <span className="text-xs text-subtle">lg · 40px</span>
      {VARIANTS.map((variant) => (
        <Fragment key={variant}>
          <code className="text-xs text-muted">{variant}</code>
          <Button variant={variant} size="sm">Button</Button>
          <Button variant={variant} size="md">Button</Button>
          <Button variant={variant} size="lg">Button</Button>
        </Fragment>
      ))}
    </div>
  )
}

export function ButtonDisabled() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {VARIANTS.map((variant) => <Button key={variant} variant={variant} disabled>{variant}</Button>)}
    </div>
  )
}

export function ButtonWithIcons() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button variant="primary"><Plus className="size-4" aria-hidden />New order</Button>
      <Button><Download className="size-4" aria-hidden />Export</Button>
      <Button><Upload className="size-4" aria-hidden />Import</Button>
      <Button><RefreshCw className="size-4" aria-hidden />Sync</Button>
      <Button variant="ghost"><Settings className="size-4" aria-hidden />Settings</Button>
      <Button variant="danger"><Trash2 className="size-4" aria-hidden />Delete</Button>
      <Button>Next<ArrowRight className="size-4" aria-hidden /></Button>
    </div>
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
    <div className="flex flex-wrap items-center gap-3">
      <Button variant="primary" loading={loading} done={done} loadingLabel="Saving" onClick={save}>Save</Button>
      <Button loading={loading} done={done} loadingLabel="Saving" onClick={save}>Save a draft</Button>
      <Button variant="danger-solid" loading loadingLabel="Deleting">Delete</Button>
      <Button loading loadingLabel="Exporting">Export</Button>
    </div>
  )
}

export function IconButtons() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <IconButton label="Add" variant="primary"><Plus className="size-4" aria-hidden /></IconButton>
      <IconButton label="Copy" variant="secondary"><Copy className="size-4" aria-hidden /></IconButton>
      <IconButton label="Settings" variant="accent"><Settings className="size-4" aria-hidden /></IconButton>
      <IconButton label="Edit" variant="ghost"><Pencil className="size-4" aria-hidden /></IconButton>
      <IconButton label="Delete" variant="danger"><Trash2 className="size-4" aria-hidden /></IconButton>
      <IconButton label="Delete for good" variant="danger-solid"><Trash2 className="size-4" aria-hidden /></IconButton>
    </div>
  )
}

export function IconButtonSizesAndStates() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <IconButton label="Edit" size="sm"><Pencil className="size-4" aria-hidden /></IconButton>
      <IconButton label="Edit" size="md"><Pencil className="size-4" aria-hidden /></IconButton>
      <IconButton label="Edit" size="lg"><Pencil className="size-4" aria-hidden /></IconButton>
      <IconButton label="Edit" disabled><Pencil className="size-4" aria-hidden /></IconButton>
      <IconButton label="Syncing" loading loadingLabel="Syncing"><RefreshCw className="size-4" aria-hidden /></IconButton>
    </div>
  )
}

export function Links() {
  return (
    <div className="flex flex-col gap-3 text-base">
      <span>A <TextLink to="/reports">link to a page</TextLink> and an <TextAnchor href="https://example.com" target="_blank" rel="noreferrer">outside link</TextAnchor> in a sentence.</span>
      <ArrowLink to="/reports">See all reports</ArrowLink>
      <div className="flex flex-wrap gap-3">
        <ButtonLink to="/reports">Open reports</ButtonLink>
        <ButtonLink to="/reports" variant="primary">New report</ButtonLink>
        <ButtonAnchor href="https://example.com" target="_blank" rel="noreferrer">Download</ButtonAnchor>
      </div>
    </div>
  )
}

export function ButtonLinkVariants() {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        {VARIANTS.map((variant) => <ButtonLink key={variant} to="/reports" variant={variant}>{variant}</ButtonLink>)}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <ButtonLink to="/reports" size="sm">Small</ButtonLink>
        <ButtonLink to="/reports" size="md">Medium</ButtonLink>
        <ButtonLink to="/reports" size="lg">Large</ButtonLink>
        <ButtonLink to="/settings" square aria-label="Settings"><Settings className="size-4" aria-hidden /></ButtonLink>
        <ButtonAnchor href="https://example.com" variant="ghost" size="sm" target="_blank" rel="noreferrer"><Download className="size-4" aria-hidden />Download</ButtonAnchor>
      </div>
    </div>
  )
}

export function MenuButtons() {
  const [view, setView] = useState('week')
  return (
    <div className="flex flex-wrap items-center gap-3">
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
    </div>
  )
}

export function MenuButtonVariants() {
  const items = [{ label: 'Rename', icon: Pencil, onSelect: () => undefined }]
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <MenuButton variant="primary" label="Primary" items={items} />
        <MenuButton variant="secondary" label="Secondary" items={items} />
        <MenuButton variant="accent" label="Accent" items={items} />
        <MenuButton variant="ghost" label="Ghost" items={items} />
        <MenuButton variant="danger" label="Danger" items={items} />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <MenuButton size="sm" label="Small" items={items} />
        <MenuButton size="md" label="Medium" items={items} />
        <MenuButton size="lg" label="Large" items={items} />
        <MenuButton size="sm" label="More actions" icon={Settings} iconOnly items={items} />
      </div>
    </div>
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
    <div className="flex flex-wrap gap-3">
      <Button
        variant="danger"
        onClick={() => confirmThen({ title: 'Delete this invoice?', message: 'Invoice INV-1042 for $1,200 will be removed.', confirmLabel: 'Delete' }, () => toast.success('Invoice deleted'))}
      >
        <Trash2 className="size-4" aria-hidden />Delete invoice
      </Button>
      <Button
        onClick={() => confirmThen({ title: 'Stop the sync?', message: 'Records already copied stay where they are.', confirmLabel: 'Stop sync', tone: 'default' }, () => toast('Sync stopped'))}
      >
        Stop sync
      </Button>
    </div>
  )
}

export function KeyHints() {
  return (
    <span className="flex flex-wrap items-center gap-2 text-sm text-muted">
      Search with <Kbd>⌘</Kbd><Kbd>K</Kbd>, focus a field with <Kbd>/</Kbd>, close with <Kbd>Esc</Kbd>.
    </span>
  )
}
