import { render } from '@testing-library/react'
import { createElement } from 'react'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { example } from './examples'
import { GROUPS } from './registry'

/** A stand-in for ResizeObserver and IntersectionObserver, which jsdom does not have. */
class QuietObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return []
  }
}

const refs = [...new Set(GROUPS.flatMap((g) => g.pages.flatMap((p) => (p.kind === 'component' ? p.examples : (p.examples ?? [])).flatMap((e) => [e.ref, ...(e.variants ?? []).map((v) => v.ref)]))))]

describe('the examples', () => {
  beforeEach(() => {
    vi.stubGlobal('ResizeObserver', QuietObserver)
    vi.stubGlobal('IntersectionObserver', QuietObserver)
    vi.stubGlobal('matchMedia', (query: string) => ({ media: query, matches: false, addEventListener: () => {}, removeEventListener: () => {} }))
  })

  it.each(refs)('renders %s', (ref) => {
    const { Component } = example(ref)
    expect(Component).not.toBeNull()
    const errors = vi.spyOn(console, 'error')
    const { unmount } = render(createElement(MemoryRouter, null, createElement(Component as never)))
    expect(errors).not.toHaveBeenCalled()
    unmount()
  })
})
