import type { FormEvent } from 'react'
import { useInfiniteQuery } from '@tanstack/react-query'
import { Link, useSearchParams } from 'react-router'
import { placeQueries } from '../api/placeQueries'
import { AccountControls } from '../components/AccountControls'
import { AppShell } from '../components/AppShell'
import { Button } from '../components/Button'
import { FavoriteToggle } from '../components/FavoriteToggle'
import { Notice } from '../components/Notice'
import { SiteHeader } from '../components/SiteHeader'
import { useSession } from '../lib/session'

export default function Home() {
  // the search lives in the URL, so it survives reloads and the back button
  const [searchParams, setSearchParams] = useSearchParams()
  const search = searchParams.get('q') ?? ''

  return (
    <AppShell>
      <SiteHeader right={<AccountControls />} />

      <section className="py-8">
        <div className="mb-6 grid gap-5 lg:grid-cols-[1fr_360px] lg:items-end">
          <h1 className="text-3xl font-semibold">Available places</h1>
          {/* keyed so the input follows the URL when it changes elsewhere */}
          <SearchForm key={search} search={search} onSearch={q => setSearchParams(q ? { q } : {})} />
        </div>

        <Places search={search} />
      </section>
    </AppShell>
  )
}

function SearchForm({ search, onSearch }: { search: string; onSearch: (search: string) => void }) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSearch(String(new FormData(event.currentTarget).get('q')).trim())
  }

  return (
    <form className="flex gap-2" onSubmit={submit} role="search">
      <label className="min-w-0 flex-1">
        <span className="sr-only">Search places</span>
        <input
          className="border-line focus:border-ink h-11 w-full border bg-white px-3 text-base outline-none"
          defaultValue={search}
          id="place-search"
          name="q"
          placeholder="Search places"
          type="search"
        />
      </label>
      {search && (
        <Button onClick={() => onSearch('')} variant="secondary">
          Clear
        </Button>
      )}
      <Button type="submit">Search</Button>
    </form>
  )
}

function Places({ search }: { search: string }) {
  const places = useInfiniteQuery(placeQueries.list(search))
  const user = useSession(session => session.user)

  if (places.isPending) return <Notice>Loading places...</Notice>
  if (!places.data) return <Notice tone="error">Places are not available right now.</Notice>

  const results = places.data.pages.flatMap(page => page.results)
  if (results.length === 0) {
    return <Notice>{search ? 'No places match that search.' : 'No places are available yet.'}</Notice>
  }

  return (
    <>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {results.map(place => (
          <li className="border-line hover:border-line-strong flex flex-col border bg-white" key={place.id}>
            <Link className="block flex-1 p-4 text-lg font-semibold break-words" to={`/places/${place.id}`}>
              {place.title}
            </Link>
            {user && (
              <div className="border-line border-t p-3">
                <FavoriteToggle place={place} />
              </div>
            )}
          </li>
        ))}
      </ul>

      {places.hasNextPage && (
        <div className="border-line mt-5 flex flex-col items-center gap-3 border-t pt-5">
          {places.isFetchNextPageError && <Notice tone="error">More places are not available right now.</Notice>}
          <Button disabled={places.isFetchingNextPage} onClick={() => void places.fetchNextPage()} variant="secondary">
            {places.isFetchingNextPage ? 'Loading...' : 'Load more'}
          </Button>
        </div>
      )}
    </>
  )
}
