import type { FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ApiError } from '../api/backend/ApiError'
import { postV1GuestReviews } from '../api/backend/generated'
import { guestQueries } from '../api/guestQueries'
import { placeQueries } from '../api/placeQueries'
import { Button } from './Button'
import { TextAreaField, TextField } from './Field'
import { Notice } from './Notice'

// Shown to a signed-in guest with a Booking of this place they haven't reviewed
export function ReviewForm({ placeId, placeTitle }: { placeId: string; placeTitle: string }) {
  const queryClient = useQueryClient()
  const reviewable = useQuery(guestQueries.reviewableBooking(placeId))
  const review = useMutation({
    mutationFn: ({ bookingId, form }: { bookingId: string; form: FormData }) =>
      postV1GuestReviews({
        body: { bookingId, rating: Number(form.get('rating')), body: String(form.get('body')) },
        throwOnError: true,
      }),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: placeQueries.reviews(placeId).queryKey }),
        queryClient.invalidateQueries({ queryKey: guestQueries.all }),
      ]),
  })

  if (review.isSuccess) {
    return (
      <div className="border-line border-t p-4">
        <Notice>Reviewed {placeTitle}.</Notice>
      </div>
    )
  }

  const bookingId = reviewable.data
  if (!bookingId) return null

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    review.mutate({ bookingId: bookingId!, form: new FormData(event.currentTarget) })
  }

  return (
    <form className="border-line space-y-4 border-t p-4" onSubmit={submit}>
      <h2 className="text-2xl font-semibold">Review this place</h2>
      <TextField id="review-rating" label="Rating" max={5} min={1} name="rating" required type="number" />
      <TextAreaField id="review-body" label="Notes" name="body" required />
      <Button className="w-full" disabled={review.isPending} type="submit">
        {review.isPending ? 'Saving...' : 'Save review'}
      </Button>
      {review.isError && (
        <Notice tone="error">
          {review.error instanceof ApiError && review.error.status === 409
            ? 'This booking already has a review.'
            : 'We could not save this review.'}
        </Notice>
      )}
    </form>
  )
}
