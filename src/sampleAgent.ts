// A local AG-UI agent for the demos: it answers from a script, as a stream of events with short pauses, so the Agent
// page works without a server or a model. Each run looks at the last message to pick what comes next.
import { AbstractAgent, EventType, type BaseEvent, type Message, type RunAgentInput } from '@ag-ui/client'
import { Observable } from 'rxjs'

/** The orders an app's own `show_order` tool looks up in the demos. */
export const ORDER_RECORDS: Record<string, { customer: string; total: string; status: string; owner: string }> = {
  '1042': { customer: 'Northwind', total: '$12,400.00', status: 'Paid', owner: 'Grace Hopper' },
}

/** The pause between events, in milliseconds. */
const STEP_MS = 45

let next = 0
const id = (prefix: string) => `${prefix}-${++next}`

/** A text message, sent a few words at a time. */
function say(text: string): BaseEvent[] {
  const messageId = id('msg')
  const words = text.match(/\S+\s*/g) ?? []
  const chunks: string[] = []
  for (let i = 0; i < words.length; i += 3) chunks.push(words.slice(i, i + 3).join(''))
  return [
    { type: EventType.TEXT_MESSAGE_START, messageId, role: 'assistant' } as BaseEvent,
    ...chunks.map((delta) => ({ type: EventType.TEXT_MESSAGE_CONTENT, messageId, delta }) as BaseEvent),
    { type: EventType.TEXT_MESSAGE_END, messageId } as BaseEvent,
  ]
}

/** A tool call, with its arguments sent in pieces. */
function call(name: string, args: object): BaseEvent[] {
  const toolCallId = id('call')
  const json = JSON.stringify(args)
  const pieces: string[] = []
  for (let i = 0; i < json.length; i += 24) pieces.push(json.slice(i, i + 24))
  return [
    { type: EventType.TOOL_CALL_START, toolCallId, toolCallName: name } as BaseEvent,
    ...pieces.map((delta) => ({ type: EventType.TOOL_CALL_ARGS, toolCallId, delta }) as BaseEvent),
    { type: EventType.TOOL_CALL_END, toolCallId } as BaseEvent,
  ]
}

/** Reasoning text, then a plan whose steps are ticked off. */
function plan(thought: string, steps: string[]): BaseEvent[] {
  const reasoningId = id('think')
  const messageId = id('plan')
  return [
    { type: EventType.REASONING_MESSAGE_START, messageId: reasoningId, role: 'reasoning' } as BaseEvent,
    ...(thought.match(/\S+\s*/g) ?? []).map((delta) => ({ type: EventType.REASONING_MESSAGE_CONTENT, messageId: reasoningId, delta }) as BaseEvent),
    { type: EventType.REASONING_MESSAGE_END, messageId: reasoningId } as BaseEvent,
    { type: EventType.ACTIVITY_SNAPSHOT, messageId, activityType: 'PLAN', content: { title: 'Plan', steps: steps.map((label, i) => ({ label, status: i === 0 ? 'running' : 'pending' })) } } as BaseEvent,
    ...steps.flatMap((_, i) => [
      { type: EventType.ACTIVITY_DELTA, messageId, activityType: 'PLAN', patch: [{ op: 'replace', path: `/steps/${i}/status`, value: 'done' }, ...(i + 1 < steps.length ? [{ op: 'replace', path: `/steps/${i + 1}/status`, value: 'running' }] : [])] } as BaseEvent,
    ]),
  ]
}

/** The name of the tool whose result is the last message, and the result. */
function lastResult(messages: readonly Message[]): { tool: string; content: string } | null {
  const last = messages.at(-1)
  if (last?.role !== 'tool') return null
  const callMessage = messages.find((m) => m.role === 'assistant' && m.toolCalls?.some((c) => c.id === last.toolCallId))
  const tool = callMessage?.role === 'assistant' ? callMessage.toolCalls?.find((c) => c.id === last.toolCallId)?.function.name : undefined
  return { tool: tool ?? '', content: typeof last.content === 'string' ? last.content : '' }
}

const REGIONS = [
  { name: 'North', value: 48200 },
  { name: 'West', value: 40100 },
  { name: 'South', value: 31750 },
  { name: 'East', value: 22400 },
]

const ORDERS = [
  ['1042', 'Northwind', '$12,400', 'Paid'],
  ['1039', 'Globex', '$9,860', 'Paid'],
  ['1047', 'Initech', '$7,215', 'Unpaid'],
  ['1035', 'Umbrella', '$6,900', 'Paid'],
  ['1051', 'Hooli', '$5,480', 'Unpaid'],
]

/** What the agent says and shows next, given the conversation so far. */
function script(messages: readonly Message[]): BaseEvent[] {
  const result = lastResult(messages)
  if (result?.tool === 'show_bars') {
    return [
      ...say('North is ahead of West by **$8.1k**, and East is the only region below its target.'),
      ...call('ask_options', {
        question: 'Which breakdown would help next?',
        options: [
          { value: 'month', label: 'By month', description: 'Revenue of each region over the last three months' },
          { value: 'team', label: 'By team', description: 'Which team closed the revenue in each region' },
        ],
      }),
    ]
  }
  if (result?.tool === 'ask_options') {
    const team = result.content.includes('team')
    return team
      ? [...say('Here is the revenue of each region by team.'), ...call('show_table', { title: 'Revenue by team', columns: [{ label: 'Region' }, { label: 'Website', align: 'right' }, { label: 'Data platform', align: 'right' }, { label: 'Operations', align: 'right' }], rows: [['North', '$21.0k', '$17.4k', '$9.8k'], ['West', '$15.2k', '$16.0k', '$8.9k'], ['South', '$12.1k', '$11.3k', '$8.4k'], ['East', '$9.0k', '$7.7k', '$5.7k']] })]
      : [...say('Here is the revenue of each region by month.'), ...call('show_table', { title: 'Revenue by month', columns: [{ label: 'Region' }, { label: 'Sep', align: 'right' }, { label: 'Oct', align: 'right' }, { label: 'Nov', align: 'right' }], rows: [['North', '$15.1k', '$16.0k', '$17.1k'], ['West', '$13.0k', '$13.4k', '$13.7k'], ['South', '$10.2k', '$10.6k', '$10.9k'], ['East', '$7.9k', '$7.3k', '$7.2k']] })]
  }
  const sinceQuestion = messages.slice(messages.findLastIndex((m) => m.role === 'user') + 1)
  const answer = sinceQuestion.find((m) => m.role === 'tool' && typeof m.content === 'string' && m.content.includes('values'))
  if (result?.tool === 'show_table' && answer) {
    return say(String(answer.content).includes('team') ? 'The Website team closed the most revenue in every region but West.' : 'East has fallen two months in a row; the other regions are growing.')
  }
  if (result?.tool === 'show_table') {
    return call('confirm_action', { title: 'Send this list to the sales team?', message: 'The five orders go to the Sales channel, with a note to follow up on the unpaid ones.', confirmLabel: 'Send', danger: false })
  }
  if (result?.tool === 'confirm_action') {
    return result.content.includes('true') ? [...say('Sent to the sales team.'), ...call('show_notice', { tone: 'ok', title: 'Sent', text: 'Two unpaid orders are marked for follow-up.' })] : say('Okay, I did not send it.')
  }
  if (result?.tool === 'ask_form') {
    if (!result.content.includes('values')) return say('Okay, I did not create the task.')
    const values = (JSON.parse(result.content) as { values: Record<string, string> }).values
    return [
      ...say(`Created the task for **${values.owner || 'the team'}**.`),
      ...call('show_checklist', { title: 'Follow-up on unpaid orders', items: [{ label: values.title || 'New task', status: 'pending', detail: values.due ? `Due ${values.due}` : undefined }, { label: 'Remind Initech', status: 'done' }, { label: 'Remind Hooli', status: 'running', detail: 'Email drafted' }] }),
      ...call('show_actions', { actions: [{ label: 'Open the task list', url: '/tasks', primary: true }, { label: 'Unpaid orders', url: '/orders?status=unpaid' }] }),
    ]
  }
  if (result?.tool === 'show_goals') {
    return [...say('East needs **$17.6k** more in three weeks; at its current pace it ends near 70%.'), ...call('suggest_replies', { replies: ['Compare with last month', 'Create a task to follow up on unpaid orders'] })]
  }
  if (result?.tool === 'show_comparison') {
    return call('suggest_replies', { replies: ['Progress toward targets', 'History of the largest order'] })
  }
  if (result) return []

  const question = String(messages.at(-1)?.content ?? '').toLowerCase()
  if (question.includes('1042')) {
    return [...say('Order 1042 is paid; the second shipment leaves on Thursday.'), ...call('show_order', { id: '1042' })]
  }
  if (question.includes('import')) {
    const messageId = id('import')
    const total = 1204
    return [
      { type: EventType.ACTIVITY_SNAPSHOT, messageId, activityType: 'IMPORT', content: { file: 'orders-november.csv', done: 0, total } } as BaseEvent,
      ...[180, 420, 690, 950, total].map((done) => ({ type: EventType.ACTIVITY_DELTA, messageId, activityType: 'IMPORT', patch: [{ op: 'replace', path: '/done', value: done }] }) as BaseEvent),
      ...say('Imported **1,204** orders from November. Three rows had no total and were skipped.'),
    ]
  }
  if (question.includes('target')) {
    return [
      ...say('Three of four regions are on pace for their quarterly target.'),
      ...call('show_trend', { items: [{ label: 'Revenue this quarter', value: '$142.5k', change: '+9% on last quarter', series: [96, 104, 111, 118, 124, 131, 137, 142.5] }, { label: 'Regions on pace', value: '3 of 4', done: 3, total: 4, note: 'East is behind', tone: 'warn' }] }),
      ...call('show_goals', { title: 'Targets this quarter', items: [{ label: 'North', value: 0.93, valueText: '$48.2k of $52k', state: 'ok', expected: 0.75 }, { label: 'West', value: 0.8, valueText: '$40.1k of $50k', expected: 0.75 }, { label: 'South', value: 0.79, valueText: '$31.8k of $40k', expected: 0.75 }, { label: 'East', value: 0.56, valueText: '$22.4k of $40k', state: 'warn', expected: 0.75 }] }),
    ]
  }
  if (question.includes('last month') || question.includes('compare')) {
    return [
      ...say('November against October, all regions:'),
      ...call('show_comparison', { before: 'Oct', after: 'Nov', unit: '$', rows: [{ label: 'Revenue', before: 38400, after: 41900 }, { label: 'Average order', before: 291, after: 327 }, { label: 'Orders', before: 132, after: 128, unit: '' }] }),
    ]
  }
  if (question.includes('task')) {
    return [
      ...say('Here is the task; check the details and pick an owner.'),
      ...call('ask_form', { title: 'New task', submitLabel: 'Create task', fields: [{ name: 'title', label: 'Title', required: true, value: 'Follow up on unpaid orders' }, { name: 'owner', label: 'Owner', type: 'select', options: ['Grace Hopper', 'Alan Turing', 'Ada Lovelace'], required: true }, { name: 'due', label: 'Due date', type: 'date' }, { name: 'notes', label: 'Notes', type: 'textarea' }] }),
    ]
  }
  if (question.includes('changes') || question.includes('history')) {
    return [
      ...say('The largest order, 1042, has changed four times since it was placed:'),
      ...call('show_timeline', { events: [{ who: 'Grace Hopper', when: 'Nov 4', text: 'Created the order for Northwind, $12,400.00.' }, { who: 'Alan Turing', when: 'Nov 5', text: 'Split the shipment in two.' }, { when: 'Nov 6', text: 'Payment received.' }, { who: 'Grace Hopper', when: 'Nov 8', text: 'Moved the second shipment to Thursday.' }] }),
      ...call('show_actions', { actions: [{ label: 'Open order 1042', url: '/orders/1042', primary: true }] }),
    ]
  }
  if (question.includes('region')) {
    return [
      ...plan('The question is about revenue by region, so I will total this quarter’s paid orders for each region and rank them.', ['Find this quarter’s paid orders', 'Total them by region', 'Rank the regions']),
      ...say('Revenue by region for this quarter, from paid orders:'),
      ...call('show_bars', { title: 'Revenue by region', unit: '$', items: REGIONS }),
    ]
  }
  if (question.includes('order')) {
    return [
      ...say('These are the five largest orders this week. Two are still unpaid.'),
      ...call('show_stats', { items: [{ label: 'Orders', value: 128, note: 'Up 6% on last week', tone: 'good' }, { label: 'Revenue', value: '$41.9k' }, { label: 'Unpaid', value: 2, tone: 'warn', note: '$12.7k' }] }),
      ...call('show_table', { title: 'Largest orders', columns: [{ label: 'Order' }, { label: 'Customer' }, { label: 'Total', align: 'right' }, { label: 'Status' }], rows: ORDERS }),
    ]
  }
  return [
    ...say('I can answer from the sample data of this site. Try one of these:'),
    ...call('suggest_replies', { replies: ['Revenue by region this quarter', 'Top orders this week', 'Progress toward targets', 'Create a task'] }),
  ]
}

/** An agent that answers from a script, in place of one that calls a model. Each instance keeps its own conversation. */
export class ScriptedAgent extends AbstractAgent {
  run(input: RunAgentInput): Observable<BaseEvent> {
    const events: BaseEvent[] = [
      { type: EventType.RUN_STARTED, threadId: input.threadId, runId: input.runId } as BaseEvent,
      ...script(input.messages),
      { type: EventType.RUN_FINISHED, threadId: input.threadId, runId: input.runId } as BaseEvent,
    ]
    return new Observable<BaseEvent>((subscriber) => {
      let i = 0
      const timer = window.setInterval(() => {
        const event = events[i++]
        if (event) subscriber.next(event)
        if (i >= events.length) {
          window.clearInterval(timer)
          subscriber.complete()
        }
      }, STEP_MS)
      return () => window.clearInterval(timer)
    })
  }
}

const shown = (toolCallId: string): Message => ({ id: `${toolCallId}-result`, role: 'tool', toolCallId, content: 'Shown to the person.' })

/** Earlier conversations, for the demos that list them: each starts an agent with its messages. */
export const PAST_CONVERSATIONS: { id: string; title: string; when: string; messages: Message[] }[] = [
  {
    id: 'regions',
    title: 'Revenue by region',
    when: 'Today',
    messages: [
      { id: 'r1', role: 'user', content: 'Revenue by region this quarter' },
      { id: 'r2', role: 'assistant', content: 'Revenue by region for this quarter, from paid orders:', toolCalls: [{ id: 'r-bars', type: 'function', function: { name: 'show_bars', arguments: JSON.stringify({ title: 'Revenue by region', items: REGIONS }) } }] },
      shown('r-bars'),
      { id: 'r3', role: 'assistant', content: 'North is ahead of West by **$8.1k**, and East is the only region below its target.' },
    ],
  },
  {
    id: 'unpaid',
    title: 'Unpaid orders',
    when: 'Yesterday',
    messages: [
      { id: 'u1', role: 'user', content: 'Which orders are unpaid?' },
      { id: 'u2', role: 'assistant', content: 'Two orders are unpaid, $12.7k in all:', toolCalls: [{ id: 'u-table', type: 'function', function: { name: 'show_table', arguments: JSON.stringify({ columns: [{ label: 'Order' }, { label: 'Customer' }, { label: 'Total', align: 'right' }], rows: ORDERS.filter((o) => o[3] === 'Unpaid').map((o) => o.slice(0, 3)) }) } }] },
      shown('u-table'),
    ],
  },
  {
    id: 'targets',
    title: 'Targets for next quarter',
    when: 'Mon',
    messages: [
      { id: 't1', role: 'user', content: 'How should we set targets for next quarter?' },
      { id: 't2', role: 'assistant', content: 'A simple start, from this quarter’s revenue:\n\n1. Keep North and West at **+5%**; both are growing steadily.\n2. Hold South level while its new team settles in.\n3. Review East by month; it fell two months in a row.' },
    ],
  },
]
