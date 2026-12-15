import type { ShellBackgroundPreset, ShellLayout, ShellWidth } from '@sarvika/drawingbook'
import type { FramelessContent } from './FramelessPages'

const LAYOUTS: readonly ShellLayout[] = ['auto', 'side', 'side-docked', 'header', 'header-full', 'header-side', 'header-search', 'frameless']
const BACKGROUNDS: readonly ShellOptions['background'][] = ['glow', 'plain', 'wash', 'dots', 'grid', 'custom']
const WIDTHS: readonly ShellWidth[] = ['fluid', 'fixed', 'narrow']
const CONTENTS: readonly ShellOptions['content'][] = ['dashboard', 'article', 'sign-in', 'split', 'sign-up', 'not-found', 'onboarding']

/** What a frame of the app shell shows, read from its address (see ShellFrame). */
export interface ShellOptions {
  /** The sample pages: `many` (sections and a group), `some` (six pages in one section) or `few` (three). */
  pages: 'many' | 'some' | 'few'
  /** AppShell's layout; `auto` chooses by the number of pages. */
  layout: ShellLayout
  /** AppShell's page background: a built-in one, or `custom` for the sample custom background (CUSTOM_BACKGROUND). */
  background: ShellBackgroundPreset | 'custom'
  /** AppShell's page width. */
  pageWidth: ShellWidth
  /** The sample page in AppShell (a dashboard, or an article of text, a table and code), or a page in FramelessShell instead (see FramelessPages). */
  content: 'dashboard' | 'article' | FramelessContent
  /** A FramelessShell page without the brand, the actions and the footer. */
  bare: boolean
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
    background: BACKGROUNDS.find((b) => b === q.get('background')) ?? 'glow',
    pageWidth: WIDTHS.find((w) => w === q.get('width')) ?? 'fluid',
    content: CONTENTS.find((c) => c === q.get('content')) ?? 'dashboard',
    bare: q.get('bare') === '1',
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
  if (o.background && o.background !== 'glow') q.set('background', o.background)
  if (o.pageWidth && o.pageWidth !== 'fluid') q.set('width', o.pageWidth)
  if (o.content && o.content !== 'dashboard') q.set('content', o.content)
  if (o.theme) q.set('theme', o.theme)
  if (o.collapsed) q.set('collapsed', '1')
  if (o.bare) q.set('bare', '1')
  if (o.page) q.set('page', o.page)
  return `${import.meta.env.BASE_URL}shell.html?${q.toString()}`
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
