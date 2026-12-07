import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { RouterProvider } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { memorySiteRouter } from './routes'
import { searchPages } from './search'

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

/** The text of every code block on the page; highlighting splits it into a span per token. */
const codeBlocks = () => Array.from(document.querySelectorAll('pre'), (pre) => pre.textContent ?? '')

describe('Drawing Book', () => {
  beforeEach(() => {
    vi.stubGlobal('ResizeObserver', QuietObserver)
    vi.stubGlobal('IntersectionObserver', QuietObserver)
    vi.stubGlobal('matchMedia', (query: string) => ({ media: query, matches: false, addEventListener: () => {}, removeEventListener: () => {} }))
    vi.stubGlobal('scrollTo', () => {})
  })

  it('lists the groups and their pages in the side menu', () => {
    renderSite('/')

    const menu = screen.getByRole('navigation', { name: 'Drawing Book' })
    for (const name of ['Getting started', 'Foundations', 'Components', 'Patterns']) expect(within(menu).getByRole('button', { name })).toBeInTheDocument()
    expect(within(menu).getByRole('link', { name: 'Keyboard' })).toHaveAttribute('href', '/patterns/keyboard')
  })

  it('folds the headings of the side menu, except the one over the current page', () => {
    renderSite('/components/data-table')
    const menu = screen.getByRole('navigation', { name: 'Drawing Book' })
    const tables = within(menu).getByRole('group', { name: 'Tables' })
    const actions = within(menu).getByRole('group', { name: 'Actions' })

    expect(within(tables).getAllByRole('link').map((a) => a.textContent)).toEqual(['Table', 'Data table', 'Pagination'])
    expect(within(actions).getByRole('button', { name: 'Actions' })).toHaveAttribute('aria-expanded', 'false')
    expect(within(actions).queryByRole('link')).not.toBeInTheDocument()
  })

  it('opens a heading of the side menu', () => {
    renderSite('/')
    const actions = within(screen.getByRole('navigation', { name: 'Drawing Book' })).getByRole('group', { name: 'Actions' })

    fireEvent.click(within(actions).getByRole('button', { name: 'Actions' }))

    expect(within(actions).getByRole('link', { name: 'Button' })).toHaveAttribute('href', '/components/button')
  })

  it('folds a group of the side menu', () => {
    renderSite('/')
    const menu = screen.getByRole('navigation', { name: 'Drawing Book' })

    fireEvent.click(within(menu).getByRole('button', { name: 'Patterns' }))

    expect(within(menu).getByRole('button', { name: 'Patterns' })).toHaveAttribute('aria-expanded', 'false')
    expect(within(menu).queryByRole('link', { name: 'Keyboard' })).not.toBeInTheDocument()
  })

  it('shows a component page with its tabs, live demo and the guidance from the docs', () => {
    renderSite('/components/button')

    expect(screen.getByRole('heading', { level: 1, name: 'Button' })).toBeInTheDocument()
    const tabs = screen.getByRole('navigation', { name: 'Page tabs' })
    expect(within(tabs).getByRole('link', { name: /Usage/ })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('heading', { level: 2, name: 'Live demo' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Look: raised' })).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Delete' }).length).toBeGreaterThan(0)
  })

  it('shows the live demo of the new page after moving from another page', async () => {
    const router = renderSite('/components/button')

    await act(() => router.navigate('/components/link'))

    expect(screen.getByRole('heading', { level: 1, name: 'Link' })).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: 'See all reports' }).length).toBeGreaterThan(0)
  })

  it('shows the code of an example on request', () => {
    renderSite('/components/button')

    fireEvent.click(screen.getAllByRole('button', { name: 'Show code' })[0] as HTMLElement)

    expect(codeBlocks().some((c) => c.includes('function ButtonVariants()'))).toBe(true)
  })

  it('lists the import, the examples with code and the props on the Code tab', () => {
    renderSite('/components/button/code')

    expect(codeBlocks()).toContain("import { Button, IconButton } from 'drawingbook-react'")
    expect(screen.getByRole('heading', { level: 3, name: 'Button' })).toBeInTheDocument()
    expect(screen.getAllByRole('cell', { name: 'variant' }).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/ButtonHTMLAttributes<HTMLButtonElement>/).length).toBeGreaterThan(0)
  })

  it('lists the tokens a component uses on the Style tab', () => {
    renderSite('/components/button/style')

    expect(screen.getByRole('cell', { name: '--color-primary' })).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: '--radius-item' })).toBeInTheDocument()
  })

  it('shows the accessibility notes of the docs', () => {
    renderSite('/components/button/accessibility')

    expect(screen.getByRole('heading', { level: 2, name: 'Accessibility' })).toBeInTheDocument()
  })

  it('shows the app shell in a frame on the side menu page', () => {
    renderSite('/app-shell/side-menu')

    expect(screen.getByTitle('Side menu')).toHaveAttribute('src', expect.stringContaining('/shell.html?pages=many'))
  })

  it('shows the color tokens with their light and dark values', () => {
    renderSite('/foundations/color')

    const row = screen.getByRole('cell', { name: '--color-canvas' }).closest('tr') as HTMLElement
    expect(within(row).getAllByText(/^#/).map((c) => c.textContent)).toEqual(['#F1F1F2', '#131316'])
  })

  it('finds pages by name, then by description, and opens one with Enter', () => {
    expect(searchPages('menu').map((r) => r.page.name).slice(0, 3)).toEqual(['Side menu', 'Account menu', 'Menu button'])
    const router = renderSite('/')
    const search = screen.getByRole('combobox', { name: 'Search Drawing Book' })

    fireEvent.change(search, { target: { value: 'side men' } })
    expect(screen.getByRole('option', { name: /Side menu/ })).toHaveAttribute('aria-selected', 'true')
    fireEvent.keyDown(search, { key: 'Enter' })

    expect(router.state.location.pathname).toBe('/app-shell/side-menu')
  })

  it('opens a page that moved at its new address', () => {
    const router = renderSite('/components/side-menu/code')

    expect(router.state.location.pathname).toBe('/app-shell/side-menu/code')
  })

  it('explains an address that is not a page', () => {
    renderSite('/reports')

    expect(screen.getByRole('heading', { level: 1, name: 'This address is not a page of Drawing Book' })).toBeInTheDocument()
  })
})
