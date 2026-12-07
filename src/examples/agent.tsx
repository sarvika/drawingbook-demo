import { useState } from 'react'
import { Plus, Sparkles } from 'lucide-react'
import { Badge, Button, Card, Disclosure, Dots, FieldList, IconButton, Markdown, Progress, Select, SidePanel, SubmitField, Table, Tabs, Td, Tr } from 'drawingbook-react'
import { AgentChat, ToolCallView, defaultActivities, defaultCatalog, defineTool, useAgent } from 'drawingbook-react/ag-ui'
import { DemoAgent, ORDER_RECORDS, PAST_CONVERSATIONS } from '../sampleAgent'

export function AgentConversation() {
  const [agent] = useState(() => new DemoAgent())
  return (
    <AgentChat
      agent={agent}
      className="h-[40rem] rounded-float bg-surface shadow-card"
      suggestions={['Revenue by region this quarter', 'Top orders this week', 'Progress toward targets', 'Create a task']}
    />
  )
}

const ORDERS = [
  ['1042', 'Northwind', '$12,400'],
  ['1039', 'Globex', '$9,860'],
  ['1047', 'Initech', '$7,215'],
  ['1035', 'Umbrella', '$6,900'],
]

export function AssistantPanel() {
  const [agent] = useState(() => new DemoAgent())
  const [open, setOpen] = useState(true)
  return (
    <div className="flex h-[36rem] gap-4">
      <Card title="Orders" className="flex-1" flush actions={!open && <Button size="sm" onClick={() => setOpen(true)}><Sparkles className="size-3.5" aria-hidden />Assistant</Button>}>
        <Table columns={[{ label: 'Order' }, { label: 'Customer' }, { label: 'Total', align: 'right' }]} minWidth={0}>
          {ORDERS.map(([id, customer, total]) => <Tr key={id}><Td>{id}</Td><Td>{customer}</Td><Td className="text-right">{total}</Td></Tr>)}
        </Table>
      </Card>
      {open && (
        <div className="flex w-96 flex-col">
          <SidePanel mode="inline" flush label="Assistant" header={<span className="font-semibold">Assistant</span>} unit="conversation" onClose={() => setOpen(false)}>
            <AgentChat agent={agent} className="flex-1" suggestions={['Top orders this week']} />
          </SidePanel>
        </div>
      )}
    </div>
  )
}

export function AssistantSheet() {
  const [agent] = useState(() => new DemoAgent())
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button variant="primary" onClick={() => setOpen(true)}><Sparkles className="size-4" aria-hidden />Ask the assistant</Button>
      {open && (
        <SidePanel mode="sheet" label="Assistant" header={<span className="font-semibold">Assistant</span>} unit="conversation" onClose={() => setOpen(false)}>
          <AgentChat agent={agent} className="flex-1" suggestions={['Revenue by region this quarter']} />
        </SidePanel>
      )}
    </>
  )
}

export function AskBox() {
  const [agent] = useState(() => new DemoAgent())
  const { view, send, stop, respond } = useAgent(agent)
  const [question, setQuestion] = useState('')
  const answer = view.items.slice(view.items.findLastIndex((it) => it.kind === 'text' && it.role === 'user') + 1)
  const ask = (text: string) => {
    send(text)
    setQuestion('')
  }
  return (
    <Card title="Ask about your orders" note="Each answer replaces the last" bodyClassName="flex flex-col gap-4 px-5 pb-5 pt-2" className="max-w-2xl">
      <SubmitField label="Question" value={question} onChange={setQuestion} onSubmit={ask} busy={view.running} onStop={stop} placeholder="Top orders this week" />
      {answer.map((it) =>
        it.kind === 'text' ? <Markdown key={it.id} streaming={it.streaming}>{it.text}</Markdown>
        : it.kind === 'tool' ? <ToolCallView key={it.id} item={it} catalog={defaultCatalog} respond={respond} />
        : null,
      )}
      {view.running && answer.length === 0 && <Dots label="Looking it up" showLabel />}
    </Card>
  )
}

/** The conversations of the list demos: the earlier ones with their messages, and new ones as they are started. */
function useConversations() {
  const [list, setList] = useState(() => PAST_CONVERSATIONS.map((c) => ({ ...c, agent: new DemoAgent({ initialMessages: c.messages }) })))
  const [at, setAt] = useState(list[0]!.id)
  const start = () => {
    const id = `new-${list.length}`
    setList((l) => [{ id, title: 'New conversation', when: 'Now', messages: [], agent: new DemoAgent() }, ...l])
    setAt(id)
  }
  return { list, current: list.find((c) => c.id === at) ?? list[0]!, setAt, start }
}

export function Conversations() {
  const { list, current, setAt, start } = useConversations()
  return (
    <div className="grid h-[36rem] grid-cols-[15rem_1fr] overflow-hidden rounded-float bg-surface shadow-card">
      <nav aria-label="Conversations" className="flex min-h-0 flex-col gap-2 border-r border-line-soft bg-panel p-2">
        <Button onClick={start} className="justify-start"><Plus className="size-4" aria-hidden />New conversation</Button>
        <ul className="flex flex-col gap-0.5 overflow-y-auto">
          {list.map((c) => (
            <li key={c.id}>
              <button type="button" aria-current={c.id === current.id || undefined} onClick={() => setAt(c.id)} className="flex w-full cursor-pointer items-baseline gap-2 rounded-control px-3 py-2 text-left text-sm text-ink-2 hover:bg-ink/5 aria-[current]:bg-accent-soft aria-[current]:text-accent-ink">
                <span className="min-w-0 flex-1 truncate font-medium">{c.title}</span>
                <span className="flex-none text-xs text-subtle">{c.when}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <AgentChat key={current.id} agent={current.agent} suggestions={['Top orders this week', 'Revenue by region this quarter']} />
    </div>
  )
}

export function ConversationTabs() {
  const { list, current, setAt, start } = useConversations()
  return (
    <div className="flex h-[36rem] flex-col overflow-hidden rounded-float bg-surface shadow-card">
      <div className="flex items-center gap-2 border-b border-line-soft p-3">
        <Tabs label="Conversations" options={list.map((c) => ({ value: c.id, label: c.title }))} value={current.id} onChange={setAt} size="sm" />
        <IconButton label="New conversation" size="sm" onClick={start}><Plus className="size-4" aria-hidden /></IconButton>
      </div>
      <AgentChat key={current.id} agent={current.agent} className="flex-1" suggestions={['Top orders this week']} />
    </div>
  )
}

export function ConversationMenu() {
  const { list, current, setAt, start } = useConversations()
  return (
    <div className="ml-auto flex h-[36rem] w-[26rem] flex-col overflow-hidden rounded-float bg-surface shadow-card">
      <div className="flex items-center gap-2 border-b border-line-soft p-3">
        <Select aria-label="Conversation" value={current.id} onChange={(e) => setAt(e.target.value)} className="min-w-0 flex-1">
          {list.map((c) => <option key={c.id} value={c.id}>{`${c.title} · ${c.when}`}</option>)}
        </Select>
        <IconButton label="New conversation" size="sm" onClick={start}><Plus className="size-4" aria-hidden /></IconButton>
      </div>
      <AgentChat key={current.id} agent={current.agent} className="flex-1" suggestions={['Top orders this week']} />
    </div>
  )
}

export function OwnTool() {
  const [agent] = useState(() => new DemoAgent())
  const showOrder = defineTool<{ id: string }>({
    name: 'show_order',
    description: 'Shows one order by its number, with its customer, total, status and owner.',
    parameters: { type: 'object', properties: { id: { type: 'string', description: 'The order number.' } }, required: ['id'] },
    render: ({ id }) => {
      const order = id ? ORDER_RECORDS[id] : undefined
      if (!order) return null
      return (
        <Card title={`Order ${id}`} actions={<Badge tone="green">{order.status}</Badge>} bodyClassName="px-5 pb-5 pt-2" className="shadow-none ring-1 ring-line">
          <FieldList items={[{ label: 'Customer', value: order.customer }, { label: 'Total', value: order.total }, { label: 'Owner', value: order.owner }]} columns={3} />
        </Card>
      )
    },
  })
  return <AgentChat agent={agent} catalog={[...defaultCatalog, showOrder]} className="h-[28rem] rounded-float bg-surface shadow-card" suggestions={['Where is order 1042?']} />
}

export function OwnActivity() {
  const [agent] = useState(() => new DemoAgent())
  const importActivity = (content: unknown) => {
    const { file = '', done = 0, total = 1 } = content as { file?: string; done?: number; total?: number }
    return (
      <div className="flex max-w-md flex-col gap-2">
        <div className="flex justify-between text-sm"><span className="font-medium text-ink">Importing {file}</span><span className="tabular text-muted">{done.toLocaleString()} of {total.toLocaleString()}</span></div>
        <Progress value={done / total} label={`Importing ${file}`} />
      </div>
    )
  }
  return <AgentChat agent={agent} activities={{ ...defaultActivities, IMPORT: importActivity }} className="h-[28rem] rounded-float bg-surface shadow-card" suggestions={['Import the November orders']} />
}

/** Draws each named catalog tool with its example arguments, as an agent's call would be drawn. */
function Gallery({ names }: { names: string[] }) {
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [sent, setSent] = useState('')
  return (
    <div className="flex max-w-2xl flex-col gap-8">
      {defaultCatalog.filter((entry) => names.includes(entry.name)).map((entry) => (
        <section key={entry.name} className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <h3 className="font-mono text-sm font-semibold text-ink">{entry.name}</h3>
            <p className="text-sm text-muted">{entry.description}</p>
          </div>
          <ToolCallView
            item={{ kind: 'tool', id: entry.name, name: entry.name, args: JSON.stringify(entry.example), status: 'done', result: answers[entry.name] }}
            catalog={defaultCatalog}
            respond={(id, result) => setAnswers((a) => ({ ...a, [id]: JSON.stringify(result) }))}
            send={setSent}
          />
          {entry.name === 'suggest_replies' && sent && <p className="text-sm text-subtle">Sent: {sent}</p>}
          <Disclosure label="Arguments">
            <pre className="overflow-x-auto rounded-control bg-ink/[0.045] px-3 py-2 font-mono text-xs leading-relaxed text-ink-2">{JSON.stringify(entry.example, null, 2)}</pre>
          </Disclosure>
        </section>
      ))}
    </div>
  )
}

export function FigureTools() {
  return <Gallery names={['show_stats', 'show_trend', 'show_bars', 'show_comparison', 'show_goals', 'show_progress']} />
}

export function RecordTools() {
  return <Gallery names={['show_table', 'show_list', 'show_fields', 'show_people', 'show_timeline', 'show_checklist', 'show_tags', 'show_links']} />
}

export function MessageTools() {
  return <Gallery names={['show_notice', 'show_empty', 'show_actions', 'suggest_replies']} />
}

export function QuestionTools() {
  return <Gallery names={['ask_options', 'ask_form', 'confirm_action']} />
}
