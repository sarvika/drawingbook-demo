import { useEffect, useRef, useState } from 'react'
import { cx, useTheme } from 'drawingbook-react'
import { shellUrl, type ShellOptions } from '../shell/options'

/** The width the app is drawn at in a frame without a fixed width: wide enough for the desktop layouts. */
const DESKTOP_WIDTH = 1200

/**
 * AppShell in a frame, with a sample brand, person and pages: the side menu, the header navigation, the command palette
 * (⌘K or Ctrl+K inside the frame) and the account menu all work. The frame follows the theme of the site. Without a
 * fixed width, the app is drawn 1200px wide and scaled down to the width of the page, so it shows its desktop layout.
 */
export default function ShellFrame({ pages = 'many', layout = 'auto', collapsed = false, page = '/reports', width, height = 560, title }: Partial<Omit<ShellOptions, 'theme'>> & {
  /** A fixed width in pixels, for a phone; the full width, scaled, without it. */
  width?: number
  height?: number
  title: string
}) {
  const { theme } = useTheme()
  const box = useRef<HTMLDivElement>(null)
  const [boxWidth, setBoxWidth] = useState(0)
  useEffect(() => {
    const el = box.current
    if (!el || width) return
    const observer = new ResizeObserver(([entry]) => setBoxWidth(entry?.contentRect.width ?? 0))
    observer.observe(el)
    return () => observer.disconnect()
  }, [width])
  const inner = width ?? Math.max(boxWidth, DESKTOP_WIDTH)
  const scale = width || !boxWidth ? 1 : boxWidth / inner
  return (
    <div ref={box} className={cx('overflow-hidden rounded-float bg-canvas shadow-card ring-1 ring-line', width ? 'mx-auto' : 'w-full')} style={{ width, height }}>
      <iframe
        key={theme}
        src={shellUrl({ pages, layout, collapsed, page, theme })}
        title={title}
        className="block origin-top-left border-0"
        style={{ width: inner, height: height / scale, transform: scale < 1 ? `scale(${scale})` : undefined }}
      />
    </div>
  )
}
