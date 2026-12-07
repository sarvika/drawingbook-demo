// Finding color codes in text, for the site to show each with a square of the color and copy it on click.

/** A color written in CSS: a hex code (3, 4, 6 or 8 digits) or an rgb(), hsl(), oklch() or oklab() value. */
const COLOR = /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b|\b(?:rgba?|hsla?|oklch|oklab)\([^()]*\)/g

/** Text cut into runs, each a color code or the text between two. */
export function splitColors(text: string): { text: string; color: boolean }[] {
  const out: { text: string; color: boolean }[] = []
  let last = 0
  for (const m of text.matchAll(COLOR)) {
    const at = m.index ?? 0
    if (at > last) out.push({ text: text.slice(last, at), color: false })
    out.push({ text: m[0], color: true })
    last = at + m[0].length
  }
  if (last < text.length) out.push({ text: text.slice(last), color: false })
  return out
}

export const hasColor = (text: string) => splitColors(text).some((r) => r.color)

/** Whether the text is one color code and nothing else. */
export const isColor = (text: string) => {
  const runs = splitColors(text.trim())
  return runs.length === 1 && runs[0]!.color
}
