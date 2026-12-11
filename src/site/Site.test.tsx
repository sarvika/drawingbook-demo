import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { RouterProvider } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { memorySiteRouter } from './routes'

/** A stand-in for ResizeObserver and IntersectionObserver, which jsdom does not have. */
class QuietObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return []
  }
}

function renderSite(path: string) {
  const router = memorySiteRouter(path)
  render(<RouterProvider router={router} />)
  return router
}

/** The h2 headings of the page itself, not of its demos. */
const pageHeadings = () => screen.getAllByRole('heading', { level: 2 }).filter((h) => !h.closest('[data-demo-stage]')).map((h) => h.textContent)

/** The text of every code block on the page; highlighting splits it into a span per token. */
const codeBlocks = () => Array.from(document.querySelectorAll('pre'), (pre) => pre.textContent ?? '')

describe('Drawing Book', () => {
  beforeEach(() => {
    vi.stubGlobal('ResizeObserver', QuietObserver)
    vi.stubGlobal('IntersectionObserver', QuietObserver)
    vi.stubGlobal('matchMedia', (query: string) => ({ media: query, matches: false, addEventListener: () => {}, removeEventListener: () => {} }))
    vi.stubGlobal('scrollTo', () => {})
  })

  it('lists the groups and their pages in the side menu of AppShell', () => {
    renderSite('/')

    const menu = screen.getByRole('navigation', { name: 'Main' })
    for (const name of ['Getting started', 'Foundations', 'Components', 'Patterns']) expect(within(menu).getByRole('button', { name })).toBeInTheDocument()
    expect(within(menu).getByRole('link', { name: 'Keyboard' })).toHaveAttribute('href', '/patterns/keyboard')
  })

  it('folds the headings of the side menu, except the one over the current page', () => {
    renderSite('/components/data-table')
    const menu = screen.getByRole('navigation', { name: 'Main' })

    expect(within(menu).getByRole('button', { name: 'Tables' })).toHaveAttribute('aria-expanded', 'true')
    expect(within(menu).getByRole('link', { name: 'Data table' })).toHaveAttribute('aria-current', 'page')
    expect(within(menu).getByRole('button', { name: 'Actions' })).toHaveAttribute('aria-expanded', 'false')
  })

  it('opens a heading of the side menu', () => {
    renderSite('/')
    const menu = screen.getByRole('navigation', { name: 'Main' })

    fireEvent.click(within(menu).getByRole('button', { name: 'Actions' }))

    expect(within(menu).getByRole('button', { name: 'Actions' })).toHaveAttribute('aria-expanded', 'true')
    expect(within(menu).getByRole('link', { name: 'Button' })).toHaveAttribute('href', '/components/button')
  })

  it('shows a component page in the fixed order: components, when to use, code examples, do\'s and don\'ts', () => {
    renderSite('/components/button')

    expect(screen.getByRole('heading', { level: 1, name: 'Button' })).toBeInTheDocument()
    const headings = pageHeadings()
    expect(headings.slice(0, 4)).toEqual(['Components', 'When to use', 'Code examples', "Do's and don'ts"])
    for (const name of ['Look: raised', 'Props', 'Tokens', 'Accessibility']) expect(headings).toContain(name)
    expect(screen.queryByRole('heading', { level: 3, name: 'When to use' })).not.toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Delete' }).length).toBeGreaterThan(0)
  })

  it('shows the live demo of the new page after moving from another page', async () => {
    const router = renderSite('/components/button')

    await act(() => router.navigate('/components/link'))

    expect(screen.getByRole('heading', { level: 1, name: 'Link' })).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: 'See all reports' }).length).toBeGreaterThan(0)
  })

  it('keeps the code of every example closed until asked, then opens it', () => {
    renderSite('/components/button')

    const buttons = screen.getAllByRole('button', { name: 'Show code' })
    expect(buttons.every((b) => b.getAttribute('aria-expanded') === 'false')).toBe(true)
    expect(codeBlocks().some((c) => c.includes('function ButtonVariants()'))).toBe(false)

    fireEvent.click(buttons[0] as HTMLElement)

    expect(screen.getByRole('button', { name: 'Hide code' })).toHaveAttribute('aria-expanded', 'true')
    expect(codeBlocks().some((c) => c.includes('function ButtonVariants()'))).toBe(true)
  })

  it('lists the import, the examples with code and the props', () => {
    renderSite('/components/button')

    expect(codeBlocks()).toContain("import { Button, IconButton } from '@sarvika/drawingbook'")
    expect(screen.getByRole('heading', { level: 3, name: 'Button' })).toBeInTheDocument()
    expect(screen.getAllByRole('cell', { name: 'variant' }).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/ButtonHTMLAttributes<HTMLButtonElement>/).length).toBeGreaterThan(0)
  })

  it('lists the tokens a component uses', () => {
    renderSite('/components/button')

    expect(screen.getByRole('cell', { name: '--color-primary' })).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: '--radius-item' })).toBeInTheDocument()
  })

  it('opens the address of a former tab at its section of the page', () => {
    const router = renderSite('/components/button/style')

    expect(router.state.location.pathname).toBe('/components/button')
    expect(router.state.location.hash).toBe('#tokens')
  })

  it('starts a pattern page with the components it is built from', () => {
    renderSite('/patterns/dashboard')

    expect(pageHeadings().slice(0, 4)).toEqual(['Components', 'When to use', 'Code examples', "Do's and don'ts"])
    const content = document.querySelector('[data-page-content]') as HTMLElement
    expect(within(content).getByRole('link', { name: 'Card' })).toHaveAttribute('href', '/components/card')
  })

  it('shows the app shell in a frame on the side menu page', () => {
    renderSite('/app-shell/side-menu')

    expect(screen.getAllByTitle('Side menu')[0]).toHaveAttribute('src', expect.stringContaining('/shell.html?pages=many'))
  })

  it('shows the color tokens with their light and dark values', () => {
    renderSite('/foundations/color')

    const row = screen.getByRole('cell', { name: '--color-canvas' }).closest('tr') as HTMLElement
    expect(within(row).getAllByText(/^#/).map((c) => c.textContent)).toEqual(['#F1F1F2', '#131316'])
  })

  it('finds pages by name or description in the command palette and opens one', async () => {
    const router = renderSite('/')

    Element.prototype.scrollIntoView = () => {}
    fireEvent.keyDown(window, { key: 'k', ctrlKey: true })
    fireEvent.change(screen.getByPlaceholderText('Search components and guides'), { target: { value: 'act on in a pill' } })
    fireEvent.click(screen.getByRole('option', { name: 'Chip' }))

    expect(router.state.location.pathname).toBe('/components/chip')
  })

  it('opens a page that moved at its new address', () => {
    const router = renderSite('/components/side-menu/code')

    expect(router.state.location.pathname).toBe('/app-shell/side-menu')
    expect(router.state.location.hash).toBe('#code-examples')
  })

  it('lists Grid under Foundations and opens its old address there', () => {
    const router = renderSite('/components/grid')

    expect(router.state.location.pathname).toBe('/foundations/grid')
    expect(screen.getByRole('heading', { level: 1, name: 'Grid' })).toBeInTheDocument()
  })

  it('explains an address that is not a page', () => {
    renderSite('/reports')

    expect(screen.getByRole('heading', { level: 1, name: 'This address is not a page of Drawing Book' })).toBeInTheDocument()
  })
})
