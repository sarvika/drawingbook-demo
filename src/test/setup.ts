// Runs before every test file: the DOM matchers of jest-dom, and a clean page and storage after each test.
import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach, vi } from 'vitest'

// Tests never reach the network: fetch fails unless a test stubs it.
beforeEach(() => {
  vi.stubGlobal('fetch', () => Promise.reject(new Error('No network in tests')))
})

afterEach(() => {
  cleanup()
  sessionStorage.clear()
  localStorage.clear()
})

// jsdom has no matchMedia; this one matches nothing (no dark device setting, motion allowed). A test that needs
// another answer stubs it with vi.stubGlobal.
if (!window.matchMedia) {
  window.matchMedia = (query: string) =>
    ({ matches: false, media: query, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false }) as MediaQueryList
}
