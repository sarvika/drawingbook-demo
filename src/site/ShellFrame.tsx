import { cx, useTheme } from 'drawingbook-react'
import { shellUrl, type ShellOptions } from '../shell/options'

/**
 * AppShell in a frame, with a sample brand, person and pages: the side menu, the header navigation, the command palette
 * (⌘K or Ctrl+K inside the frame) and the account menu all work. The frame follows the theme of the site.
 */
export default function ShellFrame({ pages = 'many', collapsed = false, page = '/reports', width, height = 560, title }: Partial<Omit<ShellOptions, 'theme'>> & {
  /** A fixed width in pixels, for a phone; the full width without it. */
  width?: number
  height?: number
  title: string
}) {
  const { theme } = useTheme()
  return (
    <div className={cx('overflow-hidden rounded-float bg-canvas shadow-card ring-1 ring-line', width ? 'mx-auto' : 'w-full')} style={{ width }}>
      <iframe key={theme} src={shellUrl({ pages, collapsed, page, theme })} title={title} className="block w-full border-0" style={{ height }} />
    </div>
  )
}
