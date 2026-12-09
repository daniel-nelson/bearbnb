import { useParams } from 'react-router'
import { AppShell } from '../components/AppShell'
import { ButtonLink } from '../components/Button'
import { Notice } from '../components/Notice'
import { SiteHeader } from '../components/SiteHeader'

export default function PlaceDetail() {
  const { id } = useParams()

  return (
    <AppShell>
      <SiteHeader right={<ButtonLink to="/">Browse places</ButtonLink>} />

      <section className="py-8">
        <h1 className="text-3xl font-semibold">Place details</h1>
        <Notice className="mt-6">Details for place {id} are coming soon.</Notice>
      </section>
    </AppShell>
  )
}
