import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DemoFrame } from './parts'
import type { ExampleRef } from './registry'

const renderFrame = (ref = 'navigation:SlidingText', title = 'Slide text') =>
  render(
    <MemoryRouter>
      <DemoFrame ex={{ ref, title }} />
    </MemoryRouter>,
  )

describe('DemoFrame full screen', () => {
  afterEach(() => {
    document.body.style.overflow = ''
  })

  it('fills the window and puts the page in full screen, and leaves with its button', () => {
    const request = vi.fn(() => Promise.resolve())
    document.documentElement.requestFullscreen = request
    renderFrame()

    const enter = screen.getByRole('button', { name: 'Full screen' })
    fireEvent.click(enter)

    expect(screen.getByRole('dialog', { name: 'Slide text, full screen' })).toBeInTheDocument()
    expect(request).toHaveBeenCalledOnce()
    expect(document.body.style.overflow).toBe('hidden')
    expect(screen.getByRole('button', { name: 'Exit full screen' })).toHaveFocus()

    fireEvent.click(screen.getByRole('button', { name: 'Exit full screen' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(document.body.style.overflow).toBe('')
    expect(enter).toHaveFocus()
  })

  it('keeps the state of the example on the way in and out', () => {
    renderFrame()
    fireEvent.click(screen.getByRole('button', { name: 'Next week' }))
    expect(screen.getByText('Week 4')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Full screen' }))
    expect(screen.getByText('Week 4')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Exit full screen' }))
    expect(screen.getByText('Week 4')).toBeInTheDocument()
  })

  it('leaves with Escape, but not while a menu of the example is open', () => {
    renderFrame()
    fireEvent.click(screen.getByRole('button', { name: 'Full screen' }))

    const menu = document.createElement('div')
    menu.setAttribute('role', 'menu')
    document.body.append(menu)
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.getByRole('dialog', { name: 'Slide text, full screen' })).toBeInTheDocument()

    menu.remove()
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})

describe('DemoFrame variants', () => {
  const ex: ExampleRef = {
    ref: 'navigation:SlidingText',
    title: 'Pick one',
    variants: [
      { ref: 'navigation:SlidingText', label: 'Slide text' },
      { ref: 'actions:ButtonVariants', label: 'Buttons', description: 'variant="primary"' },
    ],
  }

  it('shows the chosen variant under its tab and only that one in full screen', () => {
    render(
      <MemoryRouter>
        <DemoFrame ex={ex} />
      </MemoryRouter>,
    )
    const first = screen.getByRole('tab', { name: 'Slide text' })
    expect(first).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tabpanel', { name: 'Slide text' })).toBeInTheDocument()

    fireEvent.keyDown(first, { key: 'ArrowRight' })
    const second = screen.getByRole('tab', { name: /Buttons/ })
    expect(second).toHaveAttribute('aria-selected', 'true')
    expect(second).toHaveFocus()
    expect(screen.queryByRole('button', { name: 'Next week' })).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Full screen' }))
    const dialog = screen.getByRole('dialog', { name: 'Pick one: Buttons, full screen' })
    expect(dialog).not.toContainElement(second)
  })

  it('shows scroll arrows only at the ends that have more tabs', () => {
    render(
      <MemoryRouter>
        <DemoFrame ex={ex} />
      </MemoryRouter>,
    )
    const row = screen.getByRole('tablist', { name: 'Pick one' })
    expect(screen.queryByRole('button', { name: 'More variants' })).not.toBeInTheDocument()

    Object.defineProperties(row, { clientWidth: { value: 200, configurable: true }, scrollWidth: { value: 500, configurable: true } })
    fireEvent.scroll(row)
    expect(screen.getByRole('button', { name: 'More variants' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Earlier variants' })).not.toBeInTheDocument()

    row.scrollLeft = 300
    fireEvent.scroll(row)
    expect(screen.getByRole('button', { name: 'Earlier variants' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'More variants' })).not.toBeInTheDocument()
  })
})
