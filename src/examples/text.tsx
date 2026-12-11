import { useEffect, useState } from 'react'
import { Button, Markdown, Stack } from '@sarvika/drawingbook'

const NOTES = `## Release notes

The **orders** page now groups orders by customer. Other changes:

- Faster search on long lists
- A new *Unpaid* filter
  - also on the dashboard
- [x] Export to CSV
- [ ] Export to PDF

> Saved views from before the change still work.

| Report | Rows | Time |
|---|---:|---:|
| Revenue | 1,204 | 0.8 s |
| Orders | 9,871 | 2.1 s |

\`\`\`json
{ "groupBy": "customer", "filters": ["unpaid"] }
\`\`\`

Questions? Read the [guide](https://example.com/guide) or write to support@example.com.`

export function MarkdownText() {
  return <Markdown>{NOTES}</Markdown>
}

export function StreamingText() {
  const [shown, setShown] = useState(0)
  const [run, setRun] = useState(1)
  useEffect(() => {
    let n = 0
    const timer = window.setInterval(() => {
      n += 6
      setShown(Math.min(n, NOTES.length))
      if (n >= NOTES.length) window.clearInterval(timer)
    }, 40)
    return () => window.clearInterval(timer)
  }, [run])
  return (
    <Stack gap={4}>
      <Stack direction="row">
        <Button onClick={() => setRun((r) => r + 1)}>Play again</Button>
      </Stack>
      <Markdown streaming={shown < NOTES.length}>{NOTES.slice(0, shown)}</Markdown>
    </Stack>
  )
}
