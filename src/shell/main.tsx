import { StrictMode, useCallback, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { AppShell, ConfirmHost, LiveAnnouncer, RoutingProvider, type LinkProps } from '@sarvika/drawingbook'
import { ACCOUNT_ITEMS, BRAND, CUSTOM_BACKGROUND, FEW_PAGES, GO_TO, MANY_PAGES, RECORDS, SOME_PAGES, USER } from '../sample'
import { memoryStorage, shellOptions } from './options'
import SamplePage from './SamplePage'
import FramelessSample from './FramelessPages'
import { initCorners } from '../site/corners'
import '../index.css'

/**
 * The app shell (shell.html), shown in a frame on the site: AppShell with a sample brand, person and pages, or a sign-in
 * sample page in FramelessShell. The frame's address chooses the pages, the layout, the background, the page width, the sample content, the theme, the folded menu and the first page. Storage is kept in memory, so the frame
 * never changes what the site remembers in this browser. Moving between pages only changes the path in memory.
 */

const options = shellOptions(window.location.search)

// Reads the site's corner preset before the memory storage below replaces localStorage.
initCorners()

Object.defineProperty(window, 'localStorage', {
  value: memoryStorage({ 'drawingbook.shell.collapsed': String(options.collapsed), 'drawingbook-theme': options.theme }),
})
document.documentElement.dataset.theme = options.theme
document.documentElement.style.colorScheme = options.theme

const sections = { many: MANY_PAGES, some: SOME_PAGES, few: FEW_PAGES }[options.pages]
const background = options.background === 'custom' ? CUSTOM_BACKGROUND : options.background

function Shell() {
  const [path, setPath] = useState(options.page)
  const navigate = useCallback((to: string) => setPath(to), [])
  const link = useCallback(
    ({ to, onClick, ...props }: LinkProps) => (
      <a
        href={to}
        {...props}
        onClick={(e) => {
          onClick?.(e)
          e.preventDefault()
          setPath(to)
        }}
      />
    ),
    [],
  )
  return (
    <RoutingProvider link={link} navigate={navigate}>
      {options.content !== 'dashboard' && options.content !== 'article' ? (
        <FramelessSample content={options.content} bare={options.bare} background={background} />
      ) : (
        <AppShell layout={options.layout} background={background} width={options.pageWidth} brand={BRAND} sections={sections} path={path} user={USER} accountItems={ACCOUNT_ITEMS} signOut={() => setPath('/')} commands={RECORDS} goTo={GO_TO} searchPlaceholder="Search pages, people and teams…">
          <SamplePage sections={sections} path={path} content={options.content} width={options.pageWidth} />
        </AppShell>
      )}
      <LiveAnnouncer />
      <ConfirmHost />
    </RoutingProvider>
  )
}

const container = document.getElementById('root')
if (!container) throw new Error('Root element #root not found')

createRoot(container).render(
  <StrictMode>
    <Shell />
  </StrictMode>,
)
