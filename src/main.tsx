import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router'
import { initTheme } from '@sarvika/drawingbook'
import { siteRouter } from './site/routes'
import { initCorners } from './site/corners'
import './index.css'

/**
 * Drawing Book, the site of @sarvika/drawingbook: its components with sample data, and the guidance of its design docs.
 * Each page has its own path, and a Markdown version at that path with .md added.
 */

initTheme()
initCorners()

const container = document.getElementById('root')
if (!container) throw new Error('Root element #root not found')

createRoot(container).render(
  <StrictMode>
    <RouterProvider router={siteRouter()} />
  </StrictMode>,
)
