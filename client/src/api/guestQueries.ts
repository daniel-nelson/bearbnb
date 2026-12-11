import { queryOptions } from '@tanstack/react-query'
import { getV1GuestBookings, getV1GuestReviews } from './backend/generated'

export const guestQueries = {
  all: ['guest'] as const,

  // The id of a Booking of this Place that has no Review yet, or null
  reviewableBooking: (placeId: string) =>
    queryOptions({
      queryKey: [...guestQueries.all, 'reviewableBooking', placeId],
      queryFn: async ({ signal }) => {
        const [bookings, reviews] = await Promise.all([
          getV1GuestBookings({ signal, throwOnError: true }),
          getV1GuestReviews({ signal, throwOnError: true }),
        ])
        const reviewed = new Set(reviews.data.results.map(review => review.bookingId))
        const booking = bookings.data.results.find(
          booking => booking.placeId === placeId && !reviewed.has(booking.id),
        )

        return booking?.id ?? null
      },
    }),
}
