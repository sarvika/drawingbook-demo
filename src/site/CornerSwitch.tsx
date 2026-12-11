import { useState } from 'react'
import { SquareRoundCorner } from 'lucide-react'
import { MenuButton } from '@sarvika/drawingbook'
import { CORNER_PRESETS, readCorners, setCorners, type CornerPreset } from './corners'

/** A header menu that switches the corner preset of the site and the shell frame. */
export function CornerSwitch() {
  const [preset, setPreset] = useState<CornerPreset>(() => readCorners())
  const items = (Object.keys(CORNER_PRESETS) as CornerPreset[]).map((p) => ({
    label: CORNER_PRESETS[p].label,
    checked: p === preset,
    onSelect: () => { setCorners(p); setPreset(p) },
  }))
  return <MenuButton label={`Corners: ${CORNER_PRESETS[preset].label}`} icon={SquareRoundCorner} variant="ghost" iconOnly items={items} />
}
