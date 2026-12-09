import { AccountControls } from '../components/AccountControls'
import { AppShell } from '../components/AppShell'
import { Notice } from '../components/Notice'
import { SiteHeader } from '../components/SiteHeader'

export default function Home() {
  return (
    <AppShell>
      <SiteHeader right={<AccountControls />} />

      <section className="py-8">
        <h1 className="text-3xl font-semibold">Available places</h1>
        <Notice className="mt-6">Place browsing is coming soon.</Notice>
      </section>
    </AppShell>
  )
}
