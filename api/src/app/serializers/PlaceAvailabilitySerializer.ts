import { DreamSerializer, ObjectSerializer } from '@rvoh/dream'
import Booking from '#models/Booking.js'
import Place from '#models/Place.js'

// The nights a Booking occupies, with nothing about who booked them
export const PlaceOccupiedRangeSerializer = (booking: Booking) =>
  DreamSerializer(Booking, booking)
    .attribute('startsOn')
    .attribute('endsOn')

export const PlaceAvailabilitySerializer = (place: Place, bookings: Booking[]) =>
  ObjectSerializer({ occupiedRanges: bookings })
    // Psychic calls a serializer with no arguments to recognize it, so read the
    // arguments only inside callbacks
    .customAttribute('placeId', () => place.id, { openapi: 'string' })
    .rendersMany('occupiedRanges', { serializer: PlaceOccupiedRangeSerializer })
