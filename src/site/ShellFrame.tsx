import { useEffect, useRef, useState } from 'react'
import { cx, useTheme } from 'drawingbook-react'
import { shellUrl, type ShellOptions } from '../shell/options'
import { useFullScreen } from './fullScreen'

/** The width the app is drawn at in a frame without a fixed width: wide enough for the desktop layouts. */
const DESKTOP_WIDTH = 1200

/**
 * AppShell in a frame, with a sample brand, person and pages: the side menu, the header navigation, the command palette
 * (⌘K or Ctrl+K inside the frame) and the account menu all work. The frame follows the theme of the site. Without a
 * fixed width, the app is drawn 1200px wide and scaled down to the width of the page, so it shows its desktop layout.
 * In a full-screen example it fills the screen; on a screen 1200px wide or more it is drawn at its real size.
 */
export default function ShellFrame({ pages = 'many', layout = 'auto', background = 'glow', collapsed = false, page = '/reports', width, height = 560, title }: Partial<Omit<ShellOptions, 'theme'>> & {
  /** A fixed width in pixels, for a phone; the full width, scaled, without it. */
  width?: number
  height?: number
  title: string
}) {
  const { theme } = useTheme()
  const full = useFullScreen()
  const box = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ width: 0, height: 0 })
  useEffect(() => {
    const el = box.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) => setSize({ width: entry?.contentRect.width ?? 0, height: entry?.contentRect.height ?? 0 }))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  const inner = width ?? Math.max(size.width, DESKTOP_WIDTH)
  const scale = width || !size.width ? 1 : size.width / inner
  // In a full-screen example the frame fills the space under the example's bar; otherwise it is `height` tall
  const shown = full && size.height ? size.height : height
  return (
    <div
      ref={box}
      className={cx('overflow-hidden rounded-float bg-canvas shadow-card ring-1 ring-line', width ? 'mx-auto' : 'w-full', full && 'h-full')}
      style={{ width, height: full ? undefined : height }}
    >
      <iframe
        key={theme}
        src={shellUrl({ pages, layout, background, collapsed, page, theme })}
        title={title}
        className="block origin-top-left border-0"
        style={{ width: inner, height: shown / scale, transform: scale < 1 ? `scale(${scale})` : undefined }}
      />
    </div>
  )
}
