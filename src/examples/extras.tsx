import { useState } from 'react'
import { Grid, Surface, ThemeSwitch } from '@sarvika/drawingbook'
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
    <Grid span={{ lg: 6 }}>
      <RichEditor body={NOTE} onReady={(editor) => editor.on('update', () => setBody(toBody(editor)))} />
      <Surface tone="panel" elevation="none" radius="control" outline padding={3}><RichView body={body} /></Surface>
    </Grid>
  )
}

export function Theme() {
  return <ThemeSwitch />
}
