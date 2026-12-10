import { useState } from 'react'
import { AlertTriangle, ArrowRight, CalendarPlus, CircleCheck, CircleX, Lock, Plus, SearchX, Star, Tag } from 'lucide-react'
import { Avatar, Badge, Button, Chip, Dot, Empty, ErrorState, ErrorText, Field, Input, Modal, Notice, PageSkeleton, SaveLine, Skeleton, SkeletonShape, Spinner, TextLink, toast } from '@sarvika/drawingbook'

export function Badges() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge>Employee</Badge>
      <Badge tone="indigo">Manager</Badge>
      <Badge tone="green">Up to date</Badge>
      <Badge tone="amber">Needs a look</Badge>
      <Badge tone="red">Overdue</Badge>
    </div>
  )
}

const BADGE_WORDS = { gray: 'Draft', indigo: 'Owner', green: 'Paid', amber: 'Due soon', red: 'Overdue' }

export function BadgeVariants() {
  return (
    <div className="flex flex-col gap-3">
      {(['outline', 'soft', 'solid'] as const).map((variant) => (
        <div key={variant} className="flex flex-wrap items-center gap-2">
          {(['gray', 'indigo', 'green', 'amber', 'red'] as const).map((tone) => <Badge key={tone} variant={variant} tone={tone}>{BADGE_WORDS[tone]}</Badge>)}
        </div>
      ))}
    </div>
  )
}

export function BadgeIcons() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge tone="indigo" icon={Star}>Owner</Badge>
      <Badge tone="green" variant="soft" icon={CircleCheck}>Paid</Badge>
      <Badge tone="amber" variant="soft" icon={AlertTriangle}>Due soon</Badge>
      <Badge tone="red" variant="solid" icon={Lock}>Locked</Badge>
      <Badge variant="soft" dot={false}>No dot</Badge>
    </div>
  )
}

export function BadgeSizes() {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <Badge size="sm" tone="green" variant="soft">Small</Badge>
        <Badge tone="green" variant="soft">Medium</Badge>
        <Badge size="lg" tone="green" variant="soft">Large</Badge>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Badge size="sm" tone="red" variant="solid" shape="square">Small</Badge>
        <Badge tone="red" variant="solid" shape="square">Medium</Badge>
        <Badge size="lg" tone="red" variant="solid" shape="square">Large</Badge>
      </div>
    </div>
  )
}

const CHIPS = ['Team: Website', 'Overdue only', 'Nov 2026']

export function Chips() {
  const [chips, setChips] = useState(CHIPS)
  return (
    <div className="flex flex-wrap items-center gap-2">
      {chips.map((c) => <Chip key={c} label={c} onRemove={() => setChips((list) => list.filter((x) => x !== c))}>{c}</Chip>)}
      {chips.length === 0 && <Button size="sm" onClick={() => setChips(CHIPS)}>Reset</Button>}
    </div>
  )
}

export function ChipLeading() {
  const [chips, setChips] = useState(['Maya Patel', 'Design', 'Hardware'])
  const remove = (c: string) => setChips((list) => list.filter((x) => x !== c))
  return (
    <div className="flex flex-wrap items-center gap-2">
      {chips.includes('Maya Patel') && <Chip leading={<Avatar name="Maya Patel" size={20} />} onRemove={() => remove('Maya Patel')}>Maya Patel</Chip>}
      {chips.includes('Design') && <Chip leading={<Dot color="var(--color-chart-2)" />} label="Team: Design" onRemove={() => remove('Design')}>Design</Chip>}
      {chips.includes('Hardware') && <Chip icon={Tag} onRemove={() => remove('Hardware')}>Hardware</Chip>}
      {chips.length === 0 && <Button size="sm" onClick={() => setChips(['Maya Patel', 'Design', 'Hardware'])}>Reset</Button>}
    </div>
  )
}

export function ChipSizes() {
  const [on, setOn] = useState(true)
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Chip size="sm" onRemove={() => undefined}>Small</Chip>
      <Chip onRemove={() => undefined}>Medium</Chip>
      <Chip size="lg" selected={on} onClick={() => setOn(!on)}>Large</Chip>
    </div>
  )
}

const STAGES = ['New', 'Open', 'Won', 'Lost']

export function ChipToggles() {
  const [on, setOn] = useState(['Open'])
  const toggle = (s: string) => setOn((list) => (list.includes(s) ? list.filter((x) => x !== s) : [...list, s]))
  return (
    <div className="flex flex-wrap items-center gap-2">
      {STAGES.map((s) => <Chip key={s} size="lg" selected={on.includes(s)} onClick={() => toggle(s)}>{s}</Chip>)}
    </div>
  )
}

export function Notices() {
  return (
    <div className="flex flex-col gap-3">
      <Notice tone="warn" title="13 invoices are overdue" action={<Button size="sm">Review<ArrowRight className="size-4" aria-hidden /></Button>}>Send the reminders before the month closes.</Notice>
      <Notice tone="ok" title="Every order is shipped" />
      <Notice tone="bad" title="Could not save your changes" alert onDismiss={() => undefined}>Check your connection and try again.</Notice>
      <Notice tone="info" title="This month is closed">Invoices can be viewed but not changed.</Notice>
      <Notice tone="neutral" compact title="A compact neutral notice" />
    </div>
  )
}

export function NoticeCompact() {
  return (
    <div className="flex flex-col gap-2">
      <Notice compact tone="info" title="Prices include tax" />
      <Notice compact tone="warn" title="The file has 2 empty rows" />
      <Notice compact tone="ok" title="The address was checked" />
      <Notice compact tone="bad" title="The card was declined" />
      <Notice compact tone="neutral" title="Drafts are kept for 30 days" />
    </div>
  )
}

const NOTICE_WORDS = { info: 'Prices include tax', ok: 'Every order is shipped', warn: '13 invoices are overdue', bad: 'The card was declined', neutral: 'Drafts are kept for 30 days' }

export function NoticeVariants() {
  return (
    <div className="flex flex-col gap-6">
      {(['card', 'outline', 'soft', 'solid'] as const).map((variant) => (
        <div key={variant} className="flex flex-col gap-2">
          {(['info', 'ok', 'warn', 'bad', 'neutral'] as const).map((tone) => <Notice key={tone} variant={variant} tone={tone} title={NOTICE_WORDS[tone]} />)}
        </div>
      ))}
    </div>
  )
}

export function NoticeVariantParts() {
  return (
    <div className="flex flex-col gap-3">
      <Notice variant="outline" tone="info" title="The month closes on Friday" action={<Button size="sm">Open</Button>}>Invoices can be changed until then.</Notice>
      <Notice variant="soft" tone="warn" title="2 rows were skipped" onDismiss={() => undefined}>They had no amount.</Notice>
      <Notice variant="solid" tone="bad" title="Payments are paused" onDismiss={() => undefined}>The payment provider is not responding.</Notice>
      <Notice variant="soft" tone="ok" compact title="The address was checked" />
      <Notice variant="solid" tone="neutral" compact title="You are viewing a copy" />
    </div>
  )
}

export function NoticeParts() {
  return (
    <div className="flex flex-col gap-3">
      <Notice tone="info" title="A title only" />
      <Notice tone="info" title="A title and a line">The line says what to do next.</Notice>
      <Notice tone="info" title="With an action" action={<Button size="sm">Open</Button>}>The action sits on the right.</Notice>
      <Notice tone="info" title="Dismissable" onDismiss={() => undefined} dismissLabel="Hide this notice">A button at the right closes it.</Notice>
      <Notice tone="neutral" icon={Lock} title="With an icon of its own">Any Lucide icon in place of the tone's icon.</Notice>
    </div>
  )
}

export function NoticeAfterLoad() {
  const [shown, setShown] = useState(false)
  return (
    <div className="flex flex-col gap-3">
      <div><Button size="sm" onClick={() => setShown(true)} disabled={shown}>Import the file</Button></div>
      {shown && <Notice tone="warn" appear announce="2 rows were skipped" title="2 rows were skipped" onDismiss={() => setShown(false)}>It opens after 200ms and is announced once.</Notice>}
    </div>
  )
}

export function Toasts() {
  return (
    <div className="flex flex-wrap gap-2">
      <Button size="sm" onClick={() => toast.success('Invoice saved')}>Success</Button>
      <Button size="sm" onClick={() => toast.error('Could not save. Check your connection.')}>Error</Button>
      <Button size="sm" onClick={() => toast.warning('2 rows were skipped')}>Warning</Button>
      <Button size="sm" onClick={() => toast.info('The month closes on Friday')}>Info</Button>
      <Button size="sm" onClick={() => toast('Link copied')}>Plain</Button>
      <Button size="sm" onClick={() => toast.success('Order shipped', { description: 'ORD-1042 left the warehouse at 10:20.' })}>With a description</Button>
      <Button size="sm" onClick={() => toast('Order archived', { action: { label: 'Undo', onClick: () => toast('Order restored') } })}>With an action</Button>
    </div>
  )
}

export function SavingStates() {
  return (
    <div className="flex flex-wrap items-center gap-6">
      <SaveLine kind="saving">Saving…</SaveLine>
      <SaveLine kind="saved">Saved</SaveLine>
    </div>
  )
}

export function Saving() {
  const [state, setState] = useState<'saving' | 'saved' | null>(null)
  const save = () => {
    setState('saving')
    window.setTimeout(() => setState('saved'), 1200)
  }
  return (
    <div className="flex items-center gap-3">
      <Button size="sm" onClick={save}>Save a draft</Button>
      {state && <SaveLine kind={state}>{state === 'saving' ? 'Saving…' : 'Saved'}</SaveLine>}
    </div>
  )
}

export function InlineErrors() {
  return (
    <div className="flex flex-col gap-3">
      <ErrorText error={new Error('The compact error used inside forms.')} />
      <ErrorText error={new Error('Could not reach the server. Check your connection.')} />
    </div>
  )
}

export function EmptyStates() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="rounded-float bg-surface shadow-card">
        <Empty icon={CalendarPlus} title="No invoices yet" action={<Button variant="primary"><Plus className="size-4" aria-hidden />New invoice</Button>} link={<TextLink to="/help" className="text-sm">How billing works</TextLink>}>
          Create your first invoice to see it here.
        </Empty>
      </div>
      <div className="rounded-float bg-surface shadow-card">
        <Empty tone="gray" icon={SearchX} title="No invoices match these filters" action={<Button>Clear filters</Button>}>Try a wider date range or remove a filter.</Empty>
      </div>
      <div className="rounded-float bg-surface shadow-card">
        <Empty tone="ok" icon={CircleCheck} title="You are up to date">Every invoice this month is paid.</Empty>
      </div>
      <div className="rounded-float bg-surface shadow-card">
        <Empty tone="gray" icon={Lock} title="You do not have access to this report" compact>Ask an admin for the Reports permission.</Empty>
      </div>
    </div>
  )
}

export function EmptyTones() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <div className="rounded-float bg-surface shadow-card"><Empty compact tone="accent" icon={CalendarPlus} title="accent">First use</Empty></div>
      <div className="rounded-float bg-surface shadow-card"><Empty compact tone="gray" icon={SearchX} title="gray">No matches or no access</Empty></div>
      <div className="rounded-float bg-surface shadow-card"><Empty compact tone="ok" icon={CircleCheck} title="ok">All done</Empty></div>
      <div className="rounded-float bg-surface shadow-card"><Empty compact tone="warn" icon={AlertTriangle} title="warn">Something needs a look</Empty></div>
      <div className="rounded-float bg-surface shadow-card"><Empty compact tone="bad" icon={CircleX} title="bad">Something is wrong</Empty></div>
    </div>
  )
}

export function EmptyAfterFilter() {
  const [query, setQuery] = useState('')
  return (
    <div className="flex flex-col gap-3">
      <Field label="Search orders" className="max-w-xs"><Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Type to filter" /></Field>
      <div className="rounded-float bg-surface shadow-card">
        {query ? (
          <Empty live tone="gray" icon={SearchX} title={`No orders match “${query}”`} action={<Button onClick={() => setQuery('')}>Clear the search</Button>} />
        ) : (
          <p className="p-5 text-sm text-muted">Type anything: the message is announced once when it appears.</p>
        )}
      </div>
    </div>
  )
}

export function ErrorStates() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="rounded-float bg-surface shadow-card">
        <ErrorState compact title="Could not load the invoices" details="Request 7f3a-91c2 · 503" onRetry={() => undefined}>Your data is safe. Try again in a moment.</ErrorState>
      </div>
      <div className="rounded-float bg-surface shadow-card">
        <ErrorState compact tone="warn" code="404" title="This page does not exist" actions={<Button size="sm">Go home</Button>}>The link may be old.</ErrorState>
      </div>
    </div>
  )
}

export function ErrorStateFull() {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="rounded-float bg-surface shadow-card">
        <ErrorState title="Could not load the orders" details="Request 7f3a-91c2 · 503" onRetry={() => undefined} retryLabel="Load again">Nothing was lost. Try again in a moment.</ErrorState>
      </div>
      <div className="rounded-float bg-surface shadow-card">
        <ErrorState tone="warn" icon={Lock} code="403" title="You do not have access" actions={<Button>Ask for access</Button>}>An admin can give you the Reports permission.</ErrorState>
      </div>
    </div>
  )
}

export function Skeletons() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-8 w-24" />
        <Skeleton className="size-10 rounded-full" />
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <SkeletonShape variant="table" rows={3} />
        <SkeletonShape variant="list" rows={3} />
        <SkeletonShape variant="chart" />
        <SkeletonShape variant="donut" />
        <SkeletonShape variant="text" rows={4} />
        <SkeletonShape variant="calendar" />
      </div>
      <SkeletonShape variant="stats" cols={4} />
    </div>
  )
}

export function LoadingRegions() {
  const [shown, setShown] = useState(false)
  return (
    <div className="flex flex-col gap-3">
      <div><Button size="sm" onClick={() => setShown((s) => !s)}>{shown ? 'Hide' : 'Show'} the loading state</Button></div>
      {shown && (
        <>
          <div className="rounded-control ring-1 ring-line"><Spinner rows={3} /></div>
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-control ring-1 ring-line"><Spinner variant="list" rows={3} label="Loading people" /></div>
            <div className="rounded-control ring-1 ring-line"><Spinner variant="chart" onRetry={() => setShown(false)} /></div>
          </div>
          <div className="rounded-control p-4 ring-1 ring-line"><PageSkeleton cards={3} title /></div>
          <div className="rounded-control p-4 ring-1 ring-line"><PageSkeleton cards={0} blocks={2} /></div>
        </>
      )}
    </div>
  )
}

export function Dialog() {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  return (
    <>
      <Button onClick={() => setOpen(true)}>Rename team</Button>
      <Modal
        open={open}
        title="Rename team"
        onClose={close}
        footer={
          <>
            <Button variant="ghost" onClick={close}>Cancel</Button>
            <Button variant="primary" onClick={() => { close(); toast.success('Team renamed') }}>Save</Button>
          </>
        }
      >
        <Field label="Name"><Input defaultValue="Website" autoFocus /></Field>
      </Modal>
    </>
  )
}

export function DialogVariants() {
  const [open, setOpen] = useState<'wide' | 'required' | 'plain' | null>(null)
  const close = () => setOpen(null)
  return (
    <div className="flex flex-wrap gap-3">
      <Button onClick={() => setOpen('wide')}>Wide (720px)</Button>
      <Button onClick={() => setOpen('required')}>Not dismissable</Button>
      <Button onClick={() => setOpen('plain')}>No footer</Button>
      <Modal open={open === 'wide'} title="Order ORD-1042" width={720} onClose={close} footer={<Button variant="primary" onClick={close}>Done</Button>}>
        <p className="text-sm text-ink-2">A wider dialog for a short table or two fields side by side.</p>
      </Modal>
      <Modal open={open === 'required'} title="Accept the new terms" dismissable={false} onClose={close} footer={<Button variant="primary" onClick={close}>Accept</Button>}>
        <p className="text-sm text-ink-2">Escape and a click outside do nothing; Accept or the close button closes it.</p>
      </Modal>
      <Modal open={open === 'plain'} title="About this report" onClose={close}>
        <p className="text-sm text-ink-2">A dialog with text only. Escape or a click outside closes it.</p>
      </Modal>
    </div>
  )
}
