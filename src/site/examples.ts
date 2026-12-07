import type { ComponentType } from 'react'
import { exampleCode } from './source'

const MODULES = import.meta.glob('../examples/*.tsx', { eager: true }) as Record<string, Record<string, unknown>>
const SOURCES = import.meta.glob('../examples/*.tsx', { eager: true, query: '?raw', import: 'default' }) as Record<string, string>

/** An example by its ref ("actions:ButtonVariants"): the component to render and its source. */
export function example(ref: string): { Component: ComponentType | null; code: string } {
  const [file = '', name = ''] = ref.split(':')
  const path = `../examples/${file}.tsx`
  const found = MODULES[path]?.[name]
  return {
    Component: typeof found === 'function' ? (found as ComponentType) : null,
    code: exampleCode(SOURCES[path] ?? '', name),
  }
}
