import { useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ApiError } from '../api/backend/ApiError'
import { postV1GuestBookings } from '../api/backend/generated'
import { guestQueries } from '../api/guestQueries'
import { placeQueries } from '../api/placeQueries'
import { BookingCalendar, type Stay } from './BookingCalendar'
import { Button } from './Button'
import { Notice } from './Notice'

export function BookingForm({ placeId }: { placeId: string }) {
  const queryClient = useQueryClient()
  const [stay, setStay] = useState<Stay>({ startsOn: '', endsOn: '' })
  const availability = useQuery(placeQueries.availability(placeId))
  const booking = useMutation({
    mutationFn: async (body: Stay) => {
      const { data } = await postV1GuestBookings({ body: { placeId, ...body }, throwOnError: true })
      return data
    },
    // settled, not just success: a 409 means the calendar shown is out of date
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: placeQueries.availability(placeId).queryKey }),
        // a new Booking can be reviewed
        queryClient.invalidateQueries({ queryKey: guestQueries.all }),
      ]),
  })

  function select(next: Stay) {
    booking.reset()
    setStay(next)
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    booking.mutate(stay, { onSuccess: () => setStay({ startsOn: '', endsOn: '' }) })
  }

  return (
    <form className="space-y-4 p-4" onSubmit={submit}>
      <h2 className="text-2xl font-semibold">Reserve this place</h2>

      <BookingCalendar occupiedRanges={availability.data?.occupiedRanges ?? []} onChange={select} stay={stay} />

      <Button className="w-full" disabled={booking.isPending || !stay.startsOn || !stay.endsOn} type="submit">
        {booking.isPending ? 'Booking...' : 'Book place'}
      </Button>

      {booking.isSuccess && (
        <Notice>
          Booked {booking.data.startsOn} through {booking.data.endsOn}.
        </Notice>
      )}
      {booking.isError && <Notice tone="error">{errorMessage(booking.error)}</Notice>}
    </form>
  )
}

function errorMessage(error: Error) {
  return error instanceof ApiError && error.status === 409
    ? 'Those dates are unavailable.'
    : 'We could not book this place.'
}
