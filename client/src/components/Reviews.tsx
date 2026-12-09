import { useInfiniteQuery } from '@tanstack/react-query'
import { placeQueries } from '../api/placeQueries'
import { Button } from './Button'
import { Notice } from './Notice'

export function Reviews({ placeId }: { placeId: string }) {
  return (
    <section className="border-line mt-10 border-t pt-8">
      <h2 className="mb-6 text-3xl font-semibold">Guest notes</h2>
      <ReviewList placeId={placeId} />
    </section>
  )
}

function ReviewList({ placeId }: { placeId: string }) {
  const reviews = useInfiniteQuery(placeQueries.reviews(placeId))

  if (reviews.isPending) return <Notice>Loading reviews...</Notice>
  if (!reviews.data) return <Notice tone="error">Reviews are unavailable right now.</Notice>

  const results = reviews.data.pages.flatMap(page => page.results)
  if (results.length === 0) return <Notice>No reviews yet.</Notice>

  return (
    <>
      <ul className="grid gap-3 md:grid-cols-2">
        {results.map(review => (
          <li className="border-line border bg-white p-4" key={review.id}>
            <p className="text-muted text-sm font-medium tracking-[0.12em] uppercase">{review.rating} out of 5</p>
            <p className="mt-3 leading-7 break-words">{review.body}</p>
          </li>
        ))}
      </ul>

      {reviews.hasNextPage && (
        <Button
          className="mt-5"
          disabled={reviews.isFetchingNextPage}
          onClick={() => void reviews.fetchNextPage()}
          variant="secondary"
        >
          {reviews.isFetchingNextPage ? 'Loading...' : 'More reviews'}
        </Button>
      )}
    </>
  )
}
