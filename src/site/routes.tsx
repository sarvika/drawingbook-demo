import { createBrowserRouter, createMemoryRouter, type RouteObject } from 'react-router'
import SiteRoot, { Missing } from './SiteRoot'
import Home from './Home'
import PageView from './PageView'

export const ROUTES: RouteObject[] = [
  {
    element: <SiteRoot />,
    children: [
      { index: true, element: <Home /> },
      { path: ':group/:slug', element: <PageView /> },
      { path: ':group/:slug/:tab', element: <PageView /> },
      { path: '*', element: <Missing /> },
    ],
  },
]

/** The router of the site: each page has its own path under the base path, such as /components/select. */
export const siteRouter = () => createBrowserRouter(ROUTES, { basename: import.meta.env.BASE_URL.replace(/\/$/, '') || '/' })

/** The same routes in memory, for tests. */
export const memorySiteRouter = (path: string) => createMemoryRouter(ROUTES, { initialEntries: [path] })
