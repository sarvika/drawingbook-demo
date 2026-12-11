import { CircleDollarSign, Inbox, Users } from 'lucide-react'
import { Card, Column, Grid, PageHeader, SkeletonShape, Stat, Table, Td, Tr, isActiveItem, navPages, type NavSection, type ShellWidth } from '@sarvika/drawingbook'

const ROWS = [
  { team: 'North', orders: '412', revenue: '$18,400' },
  { team: 'South', orders: '366', revenue: '$15,900' },
  { team: 'West', orders: '298', revenue: '$13,900' },
]

/** An article: text, a table and a code block, so the page width and the edges they share are easy to see. */
function Article({ width }: { width: ShellWidth }) {
  return (
    <>
      <p className="text-base text-ink-2">
        Revenue grew 6% this month, led by the North team. Every block on this page takes the page's full width, so the
        text, the table and the code block line up at both edges. AppShell's width option sets that width.
      </p>
      <Card flush>
        <Table fixed highlight={false} minWidth={0} columns={[{ label: 'Team' }, { label: 'Orders' }, { label: 'Revenue' }]}>
          {ROWS.map((r) => (
            <Tr key={r.team}>
              <Td>{r.team}</Td>
              <Td>{r.orders}</Td>
              <Td>{r.revenue}</Td>
            </Tr>
          ))}
        </Table>
      </Card>
      <pre className="overflow-x-auto rounded-control bg-console p-4 font-mono text-sm text-on-console">{`<AppShell width="${width}" …>`}</pre>
    </>
  )
}

/** The page inside a shell frame: titled after the menu item it is on, with placeholder content or an article. */
export default function SamplePage({ sections, path, content = 'dashboard', width = 'fluid' }: { sections: readonly NavSection[]; path: string; content?: 'dashboard' | 'article'; /** The shell's page width, shown in the article's code block. */ width?: ShellWidth }) {
  const item = navPages(sections.flatMap((s) => s.items)).find((i) => isActiveItem(i, path))
  if (content === 'article') {
    return (
      <>
        <PageHeader title={item?.label ?? 'Page'} description="Sample content: text, a table and code at the page's width." />
        <Article width={width} />
      </>
    )
  }
  return (
    <>
      <PageHeader title={item?.label ?? 'Page'} description="Sample content. Use the menu to move between pages." />
      <Grid>
        <Column span={4}><Stat label="Revenue" value="$48,200" icon={CircleDollarSign} note="This month" /></Column>
        <Column span={4}><Stat label="People" value="42" icon={Users} note="In 6 teams" /></Column>
        <Column span={4}><Stat label="Unread" value="4" tone="warn" icon={Inbox} note="Need a reply" /></Column>
      </Grid>
      <Card title="Recent activity">
        <SkeletonShape variant="table" rows={4} />
      </Card>
    </>
  )
}
