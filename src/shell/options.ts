/** What a frame of the app shell shows, read from its address (see ShellFrame). */
export interface ShellOptions {
  /** `many` pages give the side menu, `few` the header navigation. */
  pages: 'many' | 'few'
  theme: 'light' | 'dark'
  collapsed: boolean
  /** The page the frame opens at, such as /reports. */
  page: string
}

export function shellOptions(search: string): ShellOptions {
  const q = new URLSearchParams(search)
  return {
    pages: q.get('pages') === 'few' ? 'few' : 'many',
    theme: q.get('theme') === 'dark' ? 'dark' : 'light',
    collapsed: q.get('collapsed') === '1',
    page: q.get('page') ?? '/',
  }
}

/** The address of a shell frame for these options. */
export function shellUrl(o: Partial<ShellOptions>): string {
  const q = new URLSearchParams()
  if (o.pages) q.set('pages', o.pages)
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
