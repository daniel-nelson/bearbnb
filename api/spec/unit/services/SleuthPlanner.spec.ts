import SleuthPlanner from '#services/SleuthPlanner.js'
import createBooking from '#spec/factories/BookingFactory.js'
import createPlace from '#spec/factories/PlaceFactory.js'
import { CalendarDate } from '@rvoh/dream'

describe('SleuthPlanner', () => {
  describe('.call', () => {
    const startsOn = CalendarDate.today().plus({ days: 10 })
    const endsOn = startsOn.plus({ days: 3 })
    const subject = () => SleuthPlanner.call({ startsOn, endsOn, familySizes: [4, 3] })

    it('plans stays in available Places', async () => {
      const place = await createPlace({ sleeps: 7 })

      expect(await subject()).toEqual({
        exhaustive: true,
        stays: [{ placeId: place.id, familySizes: [4, 3] }],
      })
    })

    it('omits a Place booked for any of the nights', async () => {
      const booked = await createPlace({ sleeps: 7 })
      await createBooking({
        place: booked,
        startsOn: endsOn.minus({ days: 1 }),
        endsOn: endsOn.plus({ days: 1 }),
      })

      expect((await subject()).stays).toEqual([])
    })

    it('includes a Place whose Bookings only touch the first and last days', async () => {
      const place = await createPlace({ sleeps: 7 })
      await createBooking({ place, startsOn: startsOn.minus({ days: 2 }), endsOn: startsOn })
      await createBooking({ place, startsOn: endsOn, endsOn: endsOn.plus({ days: 2 }) })

      expect((await subject()).stays).toHaveLength(1)
    })

    it('includes a Place whose overlapping Booking was cancelled', async () => {
      const place = await createPlace({ sleeps: 7 })
      const booking = await createBooking({ place, startsOn, endsOn })
      await booking.destroy()

      expect((await subject()).stays).toHaveLength(1)
    })

    it('omits a destroyed Place', async () => {
      const place = await createPlace({ sleeps: 7 })
      await place.destroy()

      expect((await subject()).stays).toEqual([])
    })
  })
})
