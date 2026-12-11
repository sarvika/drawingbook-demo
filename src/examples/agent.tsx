import { useState } from 'react'
import { Plus, Sparkles } from 'lucide-react'
import { Badge, Button, Card, CodeBlock, Disclosure, Dots, FieldList, Heading, IconButton, ListButton, Markdown, Progress, Select, SidePanel, Stack, SubmitField, Surface, Table, Tabs, Td, Text, Tr } from '@sarvika/drawingbook'
import { AgentChat, ToolCallView, defaultActivities, defaultCatalog, defineTool, useAgent, type ActivityRenderer } from '@sarvika/drawingbook/ag-ui'
import type { Message } from '@ag-ui/client'
import { ORDER_RECORDS, PAST_CONVERSATIONS, ScriptedAgent } from '../sampleAgent'

/**
 * The agent of these demos, which answers from a script. An app connects its own agent instead, such as
 * `new HttpAgent({ url: '/api/agent' })` from @ag-ui/client.
 */
const createAgent = (messages: Message[] = []) => new ScriptedAgent({ initialMessages: messages })

export function AgentConversation() {
  const [agent] = useState(() => createAgent())
  return (
    <Surface height="40rem">
      <AgentChat
        agent={agent}
        grow
        suggestions={['Revenue by region this quarter', 'Top orders this week', 'Progress toward targets', 'Create a task']}
      />
    </Surface>
  )
}

const ORDERS = [
  ['1042', 'Northwind', '$12,400'],
  ['1039', 'Globex', '$9,860'],
  ['1047', 'Initech', '$7,215'],
  ['1035', 'Umbrella', '$6,900'],
]

export function AssistantPanel() {
  const [agent] = useState(() => createAgent())
  const [open, setOpen] = useState(true)
  return (
    <Stack direction="row" gap={4} align="stretch" height="36rem">
      <Card title="Orders" grow flush actions={!open && <Button size="sm" icon={Sparkles} onClick={() => setOpen(true)}>Assistant</Button>}>
        <Table columns={[{ label: 'Order' }, { label: 'Customer' }, { label: 'Total', align: 'right' }]} minWidth={0}>
          {ORDERS.map(([id, customer, total]) => <Tr key={id}><Td>{id}</Td><Td>{customer}</Td><Td numeric>{total}</Td></Tr>)}
        </Table>
      </Card>
      {open && (
        <Stack width={384}>
          <SidePanel mode="inline" flush label="Assistant" header={<Text weight="semibold">Assistant</Text>} unit="conversation" onClose={() => setOpen(false)}>
            <AgentChat agent={agent} grow suggestions={['Top orders this week']} />
          </SidePanel>
        </Stack>
      )}
    </Stack>
  )
}

export function AssistantSheet() {
  const [agent] = useState(() => createAgent())
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button variant="primary" icon={Sparkles} onClick={() => setOpen(true)}>Ask the assistant</Button>
      {open && (
        <SidePanel mode="sheet" label="Assistant" header={<Text weight="semibold">Assistant</Text>} unit="conversation" onClose={() => setOpen(false)}>
          <AgentChat agent={agent} grow suggestions={['Revenue by region this quarter']} />
        </SidePanel>
      )}
    </>
  )
}

export function AskBox() {
  const [agent] = useState(() => createAgent())
  const { view, send, stop, respond } = useAgent(agent)
  const [question, setQuestion] = useState('')
  // The answer is everything after the person's last question
  const lastQuestion = view.items.findLastIndex((it) => it.kind === 'text' && it.role === 'user')
  const answer = view.items.slice(lastQuestion + 1)
  const ask = (text: string) => {
    send(text)
    setQuestion('')
  }
  return (
    <Stack maxWidth="2xl">
      <Card title="Ask about your orders" note="Each answer replaces the last" paddingY={2}>
        <Stack gap={4}>
          <SubmitField label="Question" value={question} onChange={setQuestion} onSubmit={ask} busy={view.running} onStop={stop} placeholder="Top orders this week" />
          {answer.map((it) =>
            it.kind === 'text' ? <Markdown key={it.id} streaming={it.streaming}>{it.text}</Markdown>
            : it.kind === 'tool' ? <ToolCallView key={it.id} item={it} catalog={defaultCatalog} respond={respond} />
            : null,
          )}
          {view.running && answer.length === 0 && <Dots label="Looking it up" showLabel />}
        </Stack>
      </Card>
    </Stack>
  )
}

/** The conversations, one agent each: an earlier one starts with its messages, a new one empty. */
function useConversations() {
  const [list, setList] = useState(() => PAST_CONVERSATIONS.map(({ id, title, when, messages }) => ({ id, title, when, agent: createAgent(messages) })))
  const [currentId, setCurrentId] = useState(list[0]!.id)
  const current = list.find((c) => c.id === currentId) ?? list[0]!
  const start = () => {
    const id = crypto.randomUUID()
    setList((l) => [{ id, title: 'New conversation', when: 'Now', agent: createAgent() }, ...l])
    setCurrentId(id)
  }
  return { list, current, open: setCurrentId, start }
}

export function Conversations() {
  const { list, current, open, start } = useConversations()
  return (
    <Surface direction="row" height="36rem" divider>
      <Surface as="nav" aria-label="Conversations" tone="panel" elevation="none" radius="none" width={240} padding={2} gap={2}>
        <Button icon={Plus} onClick={start}>New conversation</Button>
        <Stack as="ul" gap={0.5} scroll>
          {list.map((c) => (
            <li key={c.id}>
              <ListButton current={c.id === current.id} detail={c.when} onClick={() => open(c.id)}>{c.title}</ListButton>
            </li>
          ))}
        </Stack>
      </Surface>
      <AgentChat key={current.id} agent={current.agent} grow suggestions={['Top orders this week', 'Revenue by region this quarter']} />
    </Surface>
  )
}

export function ConversationTabs() {
  const { list, current, open, start } = useConversations()
  return (
    <Surface height="36rem" divider>
      <Stack direction="row" padding={3}>
        <Tabs label="Conversations" options={list.map((c) => ({ value: c.id, label: c.title }))} value={current.id} onChange={open} size="sm" />
        <IconButton label="New conversation" size="sm" icon={Plus} onClick={start} />
      </Stack>
      <AgentChat key={current.id} agent={current.agent} grow suggestions={['Top orders this week']} />
    </Surface>
  )
}

export function ConversationMenu() {
  const { list, current, open, start } = useConversations()
  return (
    <Stack align="end">
      <Surface width="26rem" height="36rem" divider>
        <Stack direction="row" padding={3}>
          <Stack grow>
            <Select aria-label="Conversation" value={current.id} onChange={(e) => open(e.target.value)}>
              {list.map((c) => <option key={c.id} value={c.id}>{`${c.title} · ${c.when}`}</option>)}
            </Select>
          </Stack>
          <IconButton label="New conversation" size="sm" icon={Plus} onClick={start} />
        </Stack>
        <AgentChat key={current.id} agent={current.agent} grow suggestions={['Top orders this week']} />
      </Surface>
    </Stack>
  )
}

/** A tool of the app: the agent calls it with an order number, and the page draws the order from its own data. */
const showOrder = defineTool<{ id: string }>({
  name: 'show_order',
  description: 'Shows one order by its number, with its customer, total, status and owner.',
  parameters: { type: 'object', properties: { id: { type: 'string', description: 'The order number.' } }, required: ['id'] },
  render: ({ id }) => {
    // The id is missing while the arguments are still arriving
    const order = id ? ORDER_RECORDS[id] : undefined
    if (!order) return null
    return (
      <Card title={`Order ${id}`} actions={<Badge tone="green">{order.status}</Badge>} variant="outline" paddingY={2}>
        <FieldList items={[{ label: 'Customer', value: order.customer }, { label: 'Total', value: order.total }, { label: 'Owner', value: order.owner }]} columns={3} />
      </Card>
    )
  },
})

export function OwnTool() {
  const [agent] = useState(() => createAgent())
  return (
    <Surface height="28rem">
      <AgentChat agent={agent} catalog={[...defaultCatalog, showOrder]} grow suggestions={['Where is order 1042?']} />
    </Surface>
  )
}

/** Draws an IMPORT activity, `{ file, done, total }`. The agent's deltas update `done`, and the bar follows. */
const importActivity: ActivityRenderer = (content) => {
  const { file = '', done = 0, total = 1 } = content as { file?: string; done?: number; total?: number }
  return (
    <Stack maxWidth="md" gap={2}>
      <Stack direction="row" justify="between">
        <Text size="sm" weight="medium" tone="ink">Importing {file}</Text>
        <Text size="sm" tone="muted" tabular>{done.toLocaleString()} of {total.toLocaleString()}</Text>
      </Stack>
      <Progress value={done / total} label={`Importing ${file}`} />
    </Stack>
  )
}

export function OwnActivity() {
  const [agent] = useState(() => createAgent())
  return (
    <Surface height="28rem">
      <AgentChat agent={agent} activities={{ ...defaultActivities, IMPORT: importActivity }} grow suggestions={['Import the November orders']} />
    </Surface>
  )
}

/**
 * Draws the named tools of the default catalog from their example arguments, as finished calls from an agent. With no
 * agent, the answers to questions and the replies a tool sends are kept here and shown.
 */
function Gallery({ names }: { names: string[] }) {
  const [answers, setAnswers] = useState<Record<string, unknown>>({})
  const [sent, setSent] = useState('')
  const tools = defaultCatalog.filter((tool) => names.includes(tool.name))
  return (
    <Stack maxWidth="2xl" gap={8}>
      {tools.map((tool) => (
        <Stack as="section" key={tool.name}>
          <Stack gap={1}>
            <Heading level={3}><Text mono>{tool.name}</Text></Heading>
            <Text as="p" size="sm" tone="muted">{tool.description}</Text>
          </Stack>
          <ToolCallView
            item={{
              kind: 'tool',
              id: tool.name,
              name: tool.name,
              args: JSON.stringify(tool.example),
              status: 'done',
              result: tool.name in answers ? JSON.stringify(answers[tool.name]) : undefined,
            }}
            catalog={defaultCatalog}
            respond={(id, result) => setAnswers((a) => ({ ...a, [id]: result }))}
            send={setSent}
          />
          {tool.name === 'suggest_replies' && sent && <Text as="p" size="sm" tone="subtle">Sent: {sent}</Text>}
          <Disclosure label="Arguments">
            <CodeBlock language="json">{JSON.stringify(tool.example, null, 2)}</CodeBlock>
          </Disclosure>
        </Stack>
      ))}
    </Stack>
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
