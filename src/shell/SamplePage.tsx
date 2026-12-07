import { CircleDollarSign, Inbox, Users } from 'lucide-react'
import { Card, PageHeader, SkeletonShape, Stat, isActiveItem, navPages, type NavSection } from 'drawingbook-react'

/** The page inside a shell frame: titled after the menu item it is on, with placeholder content. */
export default function SamplePage({ sections, path }: { sections: readonly NavSection[]; path: string }) {
  const item = navPages(sections.flatMap((s) => s.items)).find((i) => isActiveItem(i, path))
  return (
    <>
      <PageHeader title={item?.label ?? 'Page'} description="Sample content. Use the menu to move between pages." />
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Revenue" value="$48,200" icon={CircleDollarSign} note="This month" />
        <Stat label="People" value="42" icon={Users} note="In 6 teams" />
        <Stat label="Unread" value="4" tone="warn" icon={Inbox} note="Need a reply" />
      </div>
      <Card title="Recent activity">
        <SkeletonShape variant="table" rows={4} />
      </Card>
    </>
  )
}
