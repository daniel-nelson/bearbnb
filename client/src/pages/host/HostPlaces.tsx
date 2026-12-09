import { useInfiniteQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { hostQueries } from '../../api/hostQueries'
import { Button, ButtonLink } from '../../components/Button'
import { Notice } from '../../components/Notice'

export default function HostPlaces() {
  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-3xl font-semibold">Your places</h1>
        <ButtonLink to="/host/places/new" variant="primary">
          New place
        </ButtonLink>
      </div>
      <Places />
    </>
  )
}

function Places() {
  const places = useInfiniteQuery(hostQueries.places())

  if (places.isPending) return <Notice>Loading places...</Notice>

  if (!places.data) {
    return (
      <div className="space-y-4">
        <Notice tone="error">We could not load your places right now.</Notice>
        <Button onClick={() => void places.refetch()} variant="secondary">
          Try again
        </Button>
      </div>
    )
  }

  const results = places.data.pages.flatMap(page => page.results)
  if (results.length === 0) return <Notice>No places yet. Add your first to start hosting.</Notice>

  return (
    <>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {results.map(place => (
          <li className="border-line hover:border-line-strong border bg-white" key={place.id}>
            <Link className="block p-4 text-lg font-semibold break-words" to={`/host/places/${place.id}`}>
              {place.name}
            </Link>
          </li>
        ))}
      </ul>
      {places.hasNextPage && (
        <Button
          className="mt-5"
          disabled={places.isFetchingNextPage}
          onClick={() => void places.fetchNextPage()}
          variant="secondary"
        >
          {places.isFetchingNextPage ? 'Loading...' : 'Load more'}
        </Button>
      )}
    </>
  )
}
