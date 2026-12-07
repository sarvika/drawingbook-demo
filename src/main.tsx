import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router'
import { initTheme } from 'drawingbook-react'
import { siteRouter } from './site/routes'
import './index.css'

/**
 * Drawing Book, the site of drawingbook-react: its components with sample data, and the guidance of its design docs.
 * Pages have their own addresses after the #.
 */

initTheme()

const container = document.getElementById('root')
if (!container) throw new Error('Root element #root not found')

createRoot(container).render(
  <StrictMode>
    <RouterProvider router={siteRouter()} />
  </StrictMode>,
)
