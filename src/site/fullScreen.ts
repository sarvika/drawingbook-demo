// Full screen for the examples. An example fills the window (a fixed layer over the page) and the page goes full screen,
// not the example's own element: the browser shows only the full-screen element, and dialogs, menus and toasts are
// drawn on the page body, outside the example.
import { createContext, useContext } from 'react'

/** True inside an example that is full screen, so a frame in it can fill the space. */
export const FullScreenContext = createContext(false)

export const useFullScreen = (): boolean => useContext(FullScreenContext)

/** Puts the page in the browser's full screen, where it can; the example fills the window either way. */
export function enterPageFullScreen(): void {
  const page = document.documentElement
  if (document.fullscreenElement || typeof page.requestFullscreen !== 'function') return
  page.requestFullscreen().catch(() => {
    // Refused (no user gesture, or not allowed in a frame): the example still fills the window
  })
}

/** Leaves the browser's full screen, if the page is in it. */
export function exitPageFullScreen(): void {
  if (document.fullscreenElement && typeof document.exitFullscreen === 'function') {
    document.exitFullscreen().catch(() => {
      // Already left
    })
  }
}
