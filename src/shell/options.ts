import type { ShellLayout } from 'drawingbook-react'

const LAYOUTS: readonly ShellLayout[] = ['auto', 'side', 'side-docked', 'header', 'header-full', 'header-side', 'header-search']

/** What a frame of the app shell shows, read from its address (see ShellFrame). */
export interface ShellOptions {
  /** The sample pages: `many` (sections and a group), `some` (six pages in one section) or `few` (three). */
  pages: 'many' | 'some' | 'few'
  /** AppShell's layout; `auto` chooses by the number of pages. */
  layout: ShellLayout
  theme: 'light' | 'dark'
  collapsed: boolean
  /** The page the frame opens at, such as /reports. */
  page: string
}

export function shellOptions(search: string): ShellOptions {
  const q = new URLSearchParams(search)
  return {
    pages: q.get('pages') === 'few' ? 'few' : q.get('pages') === 'some' ? 'some' : 'many',
    layout: LAYOUTS.find((l) => l === q.get('layout')) ?? 'auto',
    theme: q.get('theme') === 'dark' ? 'dark' : 'light',
    collapsed: q.get('collapsed') === '1',
    page: q.get('page') ?? '/',
  }
}

/** The address of a shell frame for these options. */
export function shellUrl(o: Partial<ShellOptions>): string {
  const q = new URLSearchParams()
  if (o.pages) q.set('pages', o.pages)
  if (o.layout && o.layout !== 'auto') q.set('layout', o.layout)
  if (o.theme) q.set('theme', o.theme)
  if (o.collapsed) q.set('collapsed', '1')
  if (o.page) q.set('page', o.page)
  return `/shell.html?${q.toString()}`
}

/** A Storage kept in memory, filled with `initial`. */
export function memoryStorage(initial: Record<string, string>): Storage {
  const data = new Map(Object.entries(initial))
  return {
    get length() {
      return data.size
    },
    clear: () => data.clear(),
    getItem: (key) => data.get(key) ?? null,
    key: (i) => [...data.keys()][i] ?? null,
    removeItem: (key) => {
      data.delete(key)
    },
    setItem: (key, value) => {
      data.set(key, String(value))
    },
  }
}
