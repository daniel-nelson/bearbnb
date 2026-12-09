import { useState, type FormEvent } from 'react'
import { useMutation } from '@tanstack/react-query'
import { DateTime } from 'luxon'
import { ApiError } from '../api/backend/ApiError'
import { postV1GuestBookings } from '../api/backend/generated'
import { isoDate, today } from '../lib/dates'
import { Button } from './Button'
import { TextField } from './Field'
import { Notice } from './Notice'

export function BookingForm({ placeId }: { placeId: string }) {
  const [startsOn, setStartsOn] = useState(today)
  const [endsOn, setEndsOn] = useState(() => isoDate(DateTime.local().plus({ days: 1 })))
  const booking = useMutation({
    mutationFn: async () => {
      const { data } = await postV1GuestBookings({ body: { placeId, startsOn, endsOn }, throwOnError: true })
      return data
    },
  })

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    booking.mutate()
  }

  return (
    <form className="space-y-4 p-4" onChange={() => booking.reset()} onSubmit={submit}>
      <h2 className="text-2xl font-semibold">Reserve this place</h2>

      {/* min lets the browser refuse past check-ins and same-day checkouts */}
      <TextField
        id="booking-starts-on"
        label="Check-in"
        min={today()}
        onChange={event => setStartsOn(event.target.value)}
        required
        type="date"
        value={startsOn}
      />
      <TextField
        id="booking-ends-on"
        label="Checkout"
        min={startsOn ? isoDate(DateTime.fromISO(startsOn).plus({ days: 1 })) : undefined}
        onChange={event => setEndsOn(event.target.value)}
        required
        type="date"
        value={endsOn}
      />

      <Button className="w-full" disabled={booking.isPending} type="submit">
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
