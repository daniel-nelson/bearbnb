import { useQuery } from '@tanstack/react-query'
import { Link, Navigate, Outlet, useLocation } from 'react-router'
import { ApiError } from '../../api/backend/ApiError'
import { hostQueries } from '../../api/hostQueries'
import { AppShell } from '../../components/AppShell'
import { ButtonLink } from '../../components/Button'
import { HostOnboarding } from '../../components/host/HostOnboarding'
import { Notice } from '../../components/Notice'
import { SiteHeader } from '../../components/SiteHeader'
import { useSession } from '../../lib/session'

// Every host page renders inside this, so each can count on a signed-in Host
export default function HostLayout() {
  return (
    <AppShell>
      <SiteHeader right={<ButtonLink to="/">View site</ButtonLink>} />
      <section className="py-8">
        <RequireHost />
      </section>
    </AppShell>
  )
}

function RequireHost() {
  const { user, ready } = useSession()
  const { pathname } = useLocation()
  const host = useQuery({ ...hostQueries.current(), enabled: !!user })

  if (!ready) return <Notice>Loading...</Notice>

  if (!user) {
    return (
      <Notice>
        <Link className="text-ink font-semibold underline" to="/auth">
          Sign in
        </Link>{' '}
        to manage your places.
      </Notice>
    )
  }

  if (host.isPending) return <Notice>Loading your hosting profile...</Notice>
  if (host.data) return <Outlet />

  if (host.error instanceof ApiError && host.error.status === 404) {
    // onboarding happens on the places index; deeper pages send people there
    return pathname === '/host/places' ? <HostOnboarding /> : <Navigate replace to="/host/places" />
  }

  return <Notice tone="error">We could not load your hosting profile right now.</Notice>
}
