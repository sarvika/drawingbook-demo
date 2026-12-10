import { Link as RouterLink, useLocation, useNavigate } from 'react-router'
import { ConfirmHost, LiveAnnouncer, RoutingProvider, Toaster } from '@sarvika/drawingbook'
import SiteLayout from './SiteLayout'
import { NotFound } from './PageView'

/**
 * The site with what the components need: links through the site's router, and the hosts of toasts, announcements and
 * the confirmation dialog.
 */
export default function SiteRoot() {
  const navigate = useNavigate()
  return (
    <RoutingProvider link={RouterLink} navigate={(to) => void navigate(to)}>
      <SiteLayout />
      <Toaster />
      <LiveAnnouncer />
      <ConfirmHost />
    </RoutingProvider>
  )
}

/** Any address that is not a page. */
export function Missing() {
  return <NotFound path={useLocation().pathname} />
}
