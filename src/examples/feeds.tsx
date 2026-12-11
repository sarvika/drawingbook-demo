import { useEffect, useState } from 'react'
import { ArrowUpRight, Paperclip, Sparkles } from 'lucide-react'
import { Button, ChipGroup, CopyButton, Dots, Entry, FollowScroll, Grid, IconButton, IconMark, Markdown, Stack, StatCells, SubmitField, Surface, Text } from '@sarvika/drawingbook'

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
    <Surface height={384}>
      <FollowScroll label="Comments" grow gap={4}>
        {comments.map((c) => (
          <Entry key={c.id} name={c.name} time={c.time} appear={c.id > COMMENTS.length} actions={<CopyButton value={c.text} label="Copy comment" />}>
            {c.text}
          </Entry>
        ))}
      </FollowScroll>
      <Stack padding={4}>
        <SubmitField label="Comment" value={draft} onChange={setDraft} onSubmit={post} placeholder="Add a comment" />
      </Stack>
    </Surface>
  )
}

const EVENTS = ['Order 1042 paid', 'Order 1043 created', 'Refund for order 1031 approved', 'Order 1039 shipped', 'Customer Globex updated']

export function ActivityLog() {
  const [events, setEvents] = useState(EVENTS.map((text, i) => ({ id: i, text })))
  const add = () => setEvents((e) => [...e, { id: e.length, text: `Order ${1044 + e.length} created` }])
  return (
    <Stack>
      <Stack direction="row">
        <Button onClick={add}>Add an event</Button>
      </Stack>
      <Surface height={192}>
        <FollowScroll label="Activity" grow>
          {events.map((e) => <Entry key={e.id} name="Acme" avatar={null} time={`${9 + (e.id % 8)}:0${e.id % 6} AM`} appear={e.id >= EVENTS.length}>{e.text}</Entry>)}
        </FollowScroll>
      </Surface>
    </Stack>
  )
}

export function EntryStates() {
  return (
    <Surface padding={4} gap={4}>
      <Entry name="Grace Hopper" time="9:12 AM" meta="edited">Can we ship the rest on Thursday?</Entry>
      <Entry name="Grace Hopper" continued>The customer is fine with two shipments.</Entry>
      <Entry align="end" tone="accent" time="9:14 AM">Yes, Thursday works.</Entry>
      <Entry align="end" tone="accent" status="pending">Updating the invoice now.</Entry>
      <Entry align="end" tone="accent" status="failed" onRetry={() => {}}>And send it today.</Entry>
    </Surface>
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
    <Grid span={{ lg: 6 }}>
      <SubmitField label="Note" value={note} onChange={setNote} onSubmit={() => setNote('')} submitOn="mod-enter" hint="⌘Enter or Ctrl+Enter to save" placeholder="Add a note" submitLabel="Save note" />
      <SubmitField
        label="Question"
        value={question}
        onChange={setQuestion}
        onSubmit={ask}
        busy={busy}
        onStop={() => setBusy(false)}
        placeholder="Ask about your orders"
        before={<IconButton label="Attach a file" size="sm" icon={Paperclip} />}
      />
    </Grid>
  )
}

export function WorkingDots() {
  return (
    <Stack>
      <Dots />
      <Dots label="Totaling orders" showLabel />
    </Stack>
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
  const mark = <IconMark icon={Sparkles} />
  return (
    <Surface height="30rem">
      <FollowScroll label="Conversation" grow gap={5}>
        {!asked && <Stack padding={6}><Text as="p" size="sm" tone="subtle" align="center">Pick a question or write your own.</Text></Stack>}
        {asked && <Entry align="end" tone="accent">{asked}</Entry>}
        {asked && (
          <Entry name="Assistant" avatar={mark} actions={reply.done ? <><CopyButton value={REPLY} label="Copy reply" /><IconButton label="Open in Reports" size="sm" icon={ArrowUpRight} /></> : undefined}>
            {reply.text ? <Markdown streaming={!reply.done}>{reply.text}</Markdown> : <Dots label="Writing a reply" />}
          </Entry>
        )}
        {asked && reply.done && (
          <Entry name="Assistant" avatar={mark} continued>
            <StatCells columns={3} items={[{ key: 'r', label: 'Revenue', value: '$41.9k', note: 'Up 6%', tone: 'good' }, { key: 'o', label: 'Orders', value: 128 }, { key: 'u', label: 'Unpaid', value: 2, tone: 'warn', note: '$12.7k' }]} />
          </Entry>
        )}
      </FollowScroll>
      <Stack padding={4}>
        {!asked && <ChipGroup label="Suggested questions" items={[{ value: 'How is revenue this month?', label: 'How is revenue this month?' }, { value: 'Which orders are unpaid?', label: 'Which orders are unpaid?' }]} onPick={send} />}
        <SubmitField label="Message" value={draft} onChange={setDraft} onSubmit={send} busy={!!asked && !reply.done} onStop={() => setRun(0)} placeholder="Ask a question" />
      </Stack>
    </Surface>
  )
}
