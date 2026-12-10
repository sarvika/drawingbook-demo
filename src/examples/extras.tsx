import { useState } from 'react'
import { ThemeSwitch } from '@sarvika/drawingbook'
import { RichEditor, RichView, toBody } from '@sarvika/drawingbook/rich-text'

const NOTE = JSON.stringify({
  type: 'doc',
  content: [
    { type: 'paragraph', content: [{ type: 'text', text: 'Two more weeks for the ' }, { type: 'text', marks: [{ type: 'bold' }], text: 'Website' }, { type: 'text', text: ' release:' }] },
    { type: 'bulletList', content: [{ type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Data migration' }] }] }, { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Load tests' }] }] }] },
  ],
})

export function RichText() {
  const [body, setBody] = useState(NOTE)
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <RichEditor body={NOTE} onReady={(editor) => editor.on('update', () => setBody(toBody(editor)))} />
      <div className="rounded-control bg-panel p-3 ring-1 ring-line"><RichView body={body} /></div>
    </div>
  )
}

export function Theme() {
  return <ThemeSwitch />
}
