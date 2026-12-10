import { Fragment, useEffect, useRef, useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { announce, cx, toast } from '@sarvika/drawingbook'
import { splitColors } from './colors'

/** A checkerboard under the color, so the alpha of a translucent color shows. */
const swatchBackground = (value: string) => `linear-gradient(${value}, ${value}), repeating-conic-gradient(#D4D4D8 0 25%, #FFFFFF 0 50%) 0 0 / 8px 8px`

/** A square of a color. */
export function Swatch({ value, className }: { value: string; className?: string }) {
  return <span className={cx('inline-block size-6 flex-none rounded-chip shadow-pill', className)} style={{ background: swatchBackground(value) }} aria-hidden />
}

const COPIED_MS = 1500

/**
 * A color code with a square of the color before it. A click copies the code. `chip` is for tables and lists: the code
 * in small mono text, with a copy icon on hover. `inline` is for code: the text keeps the font and color around it.
 */
export function ColorCode({ value, variant = 'chip', className }: { value: string; variant?: 'chip' | 'inline'; className?: string }) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const copy = () => {
    navigator.clipboard.writeText(value).then(
      () => {
        setCopied(true)
        announce(`Copied ${value}`)
        window.clearTimeout(timer.current)
        timer.current = window.setTimeout(() => setCopied(false), COPIED_MS)
      },
      () => toast.error(`Couldn’t copy ${value}`),
    )
  }

  const label = copied ? `Copied ${value}` : `Copy ${value}`
  if (variant === 'inline') {
    return (
      <button
        type="button"
        onClick={copy}
        title={label}
        aria-label={label}
        className={cx('inline cursor-pointer rounded-[3px] font-[inherit] text-[inherit] decoration-dotted underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent', className)}
      >
        {copied
          ? <Check className="mr-1 inline-block size-[0.85em] align-[-0.1em] text-ok" aria-hidden />
          : <span className="mr-1 inline-block size-[0.85em] rounded-[2px] align-[-0.1em] shadow-pill" style={{ background: swatchBackground(value) }} aria-hidden />}
        {value}
      </button>
    )
  }
  return (
    <button
      type="button"
      onClick={copy}
      title={label}
      aria-label={label}
      className={cx('group -mx-1 inline-flex cursor-pointer items-center gap-2 rounded-item px-1 py-0.5 text-left hover:bg-hover focus-visible:outline-2 focus-visible:outline-accent', className)}
    >
      <Swatch value={value} className="size-4" />
      <code className="font-mono text-xs text-ink-2">{value}</code>
      {copied
        ? <Check className="size-3.5 flex-none text-ok" aria-hidden />
        : <Copy className="size-3.5 flex-none text-subtle opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100" aria-hidden />}
    </button>
  )
}

/** Text with every color code in it shown as a ColorCode. */
export function ColorText({ text, variant = 'inline' }: { text: string; variant?: 'chip' | 'inline' }) {
  return <>{splitColors(text).map((r, i) => <Fragment key={i}>{r.color ? <ColorCode value={r.text} variant={variant} /> : r.text}</Fragment>)}</>
}
