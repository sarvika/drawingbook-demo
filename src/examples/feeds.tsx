import { useEffect, useState } from 'react'
import { ArrowUpRight, Paperclip, Sparkles } from 'lucide-react'
import { Button, ChipGroup, CopyButton, Dots, Entry, FollowScroll, IconButton, Markdown, StatCells, SubmitField } from '@sarvika/drawingbook'

const COMMENTS = [
  { id: 1, name: 'Grace Hopper', time: 'Mon 9:12 AM', text: 'The customer asked to split the delivery into two shipments.' },
  { id: 2, name: 'Alan Turing', time: 'Mon 10:40 AM', text: 'Done. The second shipment leaves on Thursday.' },
  { id: 3, name: 'Katherine Johnson', time: 'Tue 8:05 AM', text: 'Invoice updated to match the two shipments.' },
]

export function CommentThread() {
  const [comments, setComments] = useState(COMMENTS)
  const [draft, setDraft] = useState('')
  const post = (text: string) => {
    setComments((c) => [...c, { id: c.length + 1, name: 'Ada Lovelace', time: 'Just now', text }])
    setDraft('')
  }
  return (
    <div className="flex h-96 flex-col rounded-float bg-surface shadow-card">
      <FollowScroll label="Comments" className="flex-1" contentClassName="flex flex-col gap-4 p-4">
        {comments.map((c) => (
          <Entry key={c.id} name={c.name} time={c.time} appear={c.id > COMMENTS.length} actions={<CopyButton value={c.text} label="Copy comment" />}>
            {c.text}
          </Entry>
        ))}
      </FollowScroll>
      <SubmitField label="Comment" value={draft} onChange={setDraft} onSubmit={post} placeholder="Add a comment" className="m-4 mt-0" />
    </div>
  )
}

const EVENTS = ['Order 1042 paid', 'Order 1043 created', 'Refund for order 1031 approved', 'Order 1039 shipped', 'Customer Globex updated']

export function ActivityLog() {
  const [events, setEvents] = useState(EVENTS.map((text, i) => ({ id: i, text })))
  const add = () => setEvents((e) => [...e, { id: e.length, text: `Order ${1044 + e.length} created` }])
  return (
    <div className="flex flex-col gap-3">
      <Button className="self-start" onClick={add}>Add an event</Button>
      <FollowScroll label="Activity" className="h-48 rounded-float bg-surface shadow-card" contentClassName="flex flex-col gap-3 p-4">
        {events.map((e) => <Entry key={e.id} name="Acme" avatar={null} time={`${9 + (e.id % 8)}:0${e.id % 6} AM`} appear={e.id >= EVENTS.length}>{e.text}</Entry>)}
      </FollowScroll>
    </div>
  )
}

export function EntryStates() {
  return (
    <div className="flex flex-col gap-4 rounded-float bg-surface p-4 shadow-card">
      <Entry name="Grace Hopper" time="9:12 AM" meta="edited">Can we ship the rest on Thursday?</Entry>
      <Entry name="Grace Hopper" continued>The customer is fine with two shipments.</Entry>
      <Entry align="end" tone="accent" time="9:14 AM">Yes, Thursday works.</Entry>
      <Entry align="end" tone="accent" status="pending">Updating the invoice now.</Entry>
      <Entry align="end" tone="accent" status="failed" onRetry={() => {}}>And send it today.</Entry>
    </div>
  )
}

export function SubmitFieldStates() {
  const [note, setNote] = useState('')
  const [question, setQuestion] = useState('')
  const [busy, setBusy] = useState(false)
  const ask = () => {
    setQuestion('')
    setBusy(true)
  }
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <SubmitField label="Note" value={note} onChange={setNote} onSubmit={() => setNote('')} submitOn="mod-enter" hint="⌘Enter or Ctrl+Enter to save" placeholder="Add a note" submitLabel="Save note" />
      <SubmitField
        label="Question"
        value={question}
        onChange={setQuestion}
        onSubmit={ask}
        busy={busy}
        onStop={() => setBusy(false)}
        placeholder="Ask about your orders"
        before={<IconButton label="Attach a file" size="sm"><Paperclip className="size-4" aria-hidden /></IconButton>}
      />
    </div>
  )
}

export function WorkingDots() {
  return (
    <div className="flex flex-col gap-3">
      <Dots />
      <Dots label="Totaling orders" showLabel />
    </div>
  )
}

const REPLY = 'Revenue this month is **$41.9k**, up 6% on last month. Two orders are still unpaid:\n\n| Order | Customer | Total |\n|---|---|---:|\n| 1047 | Initech | $7,215 |\n| 1051 | Hooli | $5,480 |'

/** A reply that arrives a few characters at a time. */
function useTyped(text: string, run: number) {
  const [shown, setShown] = useState(0)
  useEffect(() => {
    if (run === 0) return
    let n = 0
    const timer = window.setInterval(() => {
      n += 4
      setShown(Math.min(n, text.length))
      if (n >= text.length) window.clearInterval(timer)
    }, 30)
    return () => window.clearInterval(timer)
  }, [text, run])
  return { text: text.slice(0, shown), done: shown >= text.length }
}

export function Conversation() {
  const [run, setRun] = useState(0)
  const [asked, setAsked] = useState<string | null>(null)
  const [draft, setDraft] = useState('')
  const reply = useTyped(REPLY, run)
  const send = (text: string) => {
    setAsked(text)
    setDraft('')
    setRun((r) => r + 1)
  }
  const mark = <span className="grid size-7 place-items-center rounded-full bg-accent-soft text-accent-ink"><Sparkles className="size-3.5" aria-hidden /></span>
  return (
    <div className="flex h-[30rem] flex-col rounded-float bg-surface shadow-card">
      <FollowScroll label="Conversation" className="flex-1" contentClassName="flex flex-col gap-5 p-4">
        {!asked && <p className="py-6 text-center text-sm text-subtle">Pick a question or write your own.</p>}
        {asked && <Entry align="end" tone="accent">{asked}</Entry>}
        {asked && (
          <Entry name="Assistant" avatar={mark} actions={reply.done ? <><CopyButton value={REPLY} label="Copy reply" /><IconButton label="Open in Reports" size="sm"><ArrowUpRight className="size-3.5" aria-hidden /></IconButton></> : undefined}>
            {reply.text ? <Markdown streaming={!reply.done}>{reply.text}</Markdown> : <Dots label="Writing a reply" />}
          </Entry>
        )}
        {asked && reply.done && (
          <Entry name="Assistant" avatar={mark} continued>
            <StatCells columns={3} items={[{ key: 'r', label: 'Revenue', value: '$41.9k', note: 'Up 6%', tone: 'good' }, { key: 'o', label: 'Orders', value: 128 }, { key: 'u', label: 'Unpaid', value: 2, tone: 'warn', note: '$12.7k' }]} />
          </Entry>
        )}
      </FollowScroll>
      <div className="flex flex-col gap-3 p-4 pt-0">
        {!asked && <ChipGroup label="Suggested questions" items={[{ value: 'How is revenue this month?', label: 'How is revenue this month?' }, { value: 'Which orders are unpaid?', label: 'Which orders are unpaid?' }]} onPick={send} />}
        <SubmitField label="Message" value={draft} onChange={setDraft} onSubmit={send} busy={!!asked && !reply.done} onStop={() => setRun(0)} placeholder="Ask a question" />
      </div>
    </div>
  )
}
