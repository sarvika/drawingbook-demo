import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { GitHubLink, REPO_URL } from './GitHubLink'

const respond = (status: number, body: unknown) =>
  vi.fn(() => Promise.resolve(new Response(JSON.stringify(body), { status })))

describe('GitHubLink', () => {
  it('shows the star count from the GitHub API', async () => {
    vi.stubGlobal('fetch', respond(200, { stargazers_count: 1234 }))
    render(<GitHubLink />)
    const link = await screen.findByRole('link', { name: 'Drawing Book on GitHub, 1234 stars' })
    expect(link).toHaveAttribute('href', REPO_URL)
    expect(link).toHaveTextContent('1.2K')
    expect(sessionStorage.getItem('drawingbook-demo:stars')).toBe('1234')
  })

  it('shows the mark alone when the API gives no count', async () => {
    const fetch = respond(404, { message: 'Not Found' })
    vi.stubGlobal('fetch', fetch)
    render(<GitHubLink />)
    await vi.waitFor(() => expect(fetch).toHaveBeenCalled())
    expect(screen.getByRole('link', { name: 'Drawing Book on GitHub' })).toHaveTextContent('')
  })

  it('uses the count kept for the session without fetching', () => {
    sessionStorage.setItem('drawingbook-demo:stars', '1')
    const fetch = respond(200, { stargazers_count: 5 })
    vi.stubGlobal('fetch', fetch)
    render(<GitHubLink />)
    expect(screen.getByRole('link', { name: 'Drawing Book on GitHub, 1 star' })).toHaveTextContent('1')
    expect(fetch).not.toHaveBeenCalled()
  })
})
