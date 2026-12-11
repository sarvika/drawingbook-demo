/**
 * Corner presets for comparing radius settings on the site. Each preset sets the five radius tokens on the root
 * element. The choice is kept in this browser and also applies inside the app shell frame.
 */

export const CORNERS_KEY = 'drawingbook-demo.corners'

export type CornerPreset = 'current' | 'soft' | 'tight' | 'sharp'

type Radii = Record<'chip' | 'control' | 'item' | 'float' | 'pill', string>

/** Radius values per preset. `current` is the library's own values. */
export const CORNER_PRESETS: Record<CornerPreset, { label: string; radii: Radii }> = {
  current: { label: 'Current', radii: { chip: '4px', control: '8px', item: '10px', float: '16px', pill: '9999px' } },
  soft: { label: 'Soft', radii: { chip: '3px', control: '6px', item: '6px', float: '10px', pill: '9999px' } },
  tight: { label: 'Tight', radii: { chip: '2px', control: '4px', item: '4px', float: '8px', pill: '6px' } },
  sharp: { label: 'Sharp', radii: { chip: '1px', control: '2px', item: '2px', float: '4px', pill: '2px' } },
}

export function isCornerPreset(v: unknown): v is CornerPreset {
  return typeof v === 'string' && Object.hasOwn(CORNER_PRESETS, v)
}

/** The saved preset; `current` when nothing is saved or the browser blocks storage. */
export function readCorners(storage: Pick<Storage, 'getItem'> = localStorage): CornerPreset {
  try {
    const v = storage.getItem(CORNERS_KEY)
    return isCornerPreset(v) ? v : 'current'
  } catch {
    return 'current'
  }
}

/** Sets the radius tokens of a preset on the root element. `current` removes the overrides. */
export function applyCorners(preset: CornerPreset, root: HTMLElement = document.documentElement) {
  for (const [name, value] of Object.entries(CORNER_PRESETS[preset].radii)) {
    if (preset === 'current') root.style.removeProperty(`--radius-${name}`)
    else root.style.setProperty(`--radius-${name}`, value)
  }
}

/** Saves and applies a preset. */
export function setCorners(preset: CornerPreset) {
  try {
    if (preset === 'current') localStorage.removeItem(CORNERS_KEY)
    else localStorage.setItem(CORNERS_KEY, preset)
  } catch {
    // Storage is blocked: the change still applies for this visit.
  }
  applyCorners(preset)
}

/** Applies the saved preset and follows changes made in other documents of this site, such as the shell frame's parent. */
export function initCorners(storage: Pick<Storage, 'getItem'> = localStorage) {
  applyCorners(readCorners(storage))
  window.addEventListener('storage', (e) => {
    if (e.key === CORNERS_KEY || e.key === null) applyCorners(isCornerPreset(e.newValue) ? e.newValue : 'current')
  })
}
