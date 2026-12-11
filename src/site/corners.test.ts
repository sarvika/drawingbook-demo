import { afterEach, describe, expect, it } from 'vitest'
import { applyCorners, CORNERS_KEY, readCorners, setCorners } from './corners'

describe('corner presets', () => {
  afterEach(() => { localStorage.clear(); applyCorners('current') })

  it('is current when nothing or something unknown is saved', () => {
    expect(readCorners()).toBe('current')
    localStorage.setItem(CORNERS_KEY, 'round')
    expect(readCorners()).toBe('current')
  })

  it('saves a preset and sets its radius tokens on the root', () => {
    setCorners('tight')
    expect(localStorage.getItem(CORNERS_KEY)).toBe('tight')
    expect(document.documentElement.style.getPropertyValue('--radius-pill')).toBe('6px')
    expect(document.documentElement.style.getPropertyValue('--radius-float')).toBe('8px')
  })

  it('removes the overrides for current', () => {
    setCorners('sharp')
    setCorners('current')
    expect(localStorage.getItem(CORNERS_KEY)).toBeNull()
    expect(document.documentElement.style.getPropertyValue('--radius-control')).toBe('')
  })
})
