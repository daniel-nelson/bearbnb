import Place from '#models/Place.js'
import SleuthPlanner from '#services/SleuthPlanner.js'
import createGuest from '#spec/factories/GuestFactory.js'
import createLocalizedText from '#spec/factories/LocalizedTextFactory.js'
import createPlace from '#spec/factories/PlaceFactory.js'
import createUser from '#spec/factories/UserFactory.js'
import { RequestQuery, session, SpecRequestType } from '#spec/unit/helpers/authentication.js'
import { ThreadPoolFullError } from '#src/utils/runInThread.js'
import { CalendarDate } from '@rvoh/dream'

describe('V1/Guest/SleuthPlanController', () => {
  let request: SpecRequestType

  beforeEach(async () => {
    const user = await createUser()
    await createGuest({ user })
    request = await session(user)
  })

  describe('GET show', () => {
    let query: RequestQuery<'get', '/v1/guest/sleuth-plan'>

    const subject = async <StatusCode extends 200 | 400 | 409 | 503>(expectedStatus: StatusCode) => {
      return request.get('/v1/guest/sleuth-plan', expectedStatus, {
        query,
        headers: { 'accept-language': 'es-ES' },
      })
    }

    beforeEach(() => {
      const startsOn = CalendarDate.today().plus({ days: 10 })
      query = {
        startsOn: startsOn.toISO(),
        endsOn: startsOn.plus({ days: 3 }).toISO(),
        familySizes: [4, 3, 2],
      }
    })

    it('returns where each family stays', async () => {
      const bigPlace = await createPlace({ sleeps: 6 })
      await createLocalizedText({ localizable: bigPlace, locale: 'es-ES', title: 'La cueva grande' })
      const smallPlace = await createPlace({ sleeps: 3 })
      await createLocalizedText({ localizable: smallPlace, locale: 'es-ES', title: 'La cueva pequeña' })

      const { body } = await subject(200)

      expect(body).toEqual({
        exhaustive: true,
        stays: [
          {
            familySizes: [4, 2],
            sleeps: 6,
            place: { id: bigPlace.id, title: 'La cueva grande', favoriteId: null, favorited: false },
          },
          {
            familySizes: [3],
            sleeps: 3,
            place: { id: smallPlace.id, title: 'La cueva pequeña', favoriteId: null, favorited: false },
          },
        ],
      })
    })

    it('plans for a single family', async () => {
      query.familySizes = [4]
      await createPlace({ sleeps: 4 })

      const { body } = await subject(200)

      expect(body.stays).toEqual([expect.objectContaining({ familySizes: [4] })])
    })

    context('when the sleuth does not fit', () => {
      it('returns no stays', async () => {
        const { body } = await subject(200)

        expect(body).toEqual({ exhaustive: true, stays: [] })
      })
    })

    context('when endsOn is not after startsOn', () => {
      it('returns 400', async () => {
        query.endsOn = query.startsOn

        await subject(400)
      })
    })

    context('with no families', () => {
      it('returns 400', async () => {
        query.familySizes = []

        await subject(400)
      })
    })

    context('with more families than one request may plan for', () => {
      it('returns 400', async () => {
        query.familySizes = Array.from({ length: 31 }, () => 2)

        await subject(400)
      })
    })

    context('with an empty family', () => {
      it('returns 400', async () => {
        query.familySizes = [4, 0]

        await subject(400)
      })
    })

    context('when every planning thread is busy', () => {
      it('returns 503', async () => {
        vi.spyOn(SleuthPlanner, 'call').mockRejectedValue(new ThreadPoolFullError())

        await subject(503)
      })
    })

    context('when a planned Place is destroyed before the plan is rendered', () => {
      it('returns 409', async () => {
        query.familySizes = [4]
        const place = await createPlace({ sleeps: 4 })
        const realCall = SleuthPlanner.call.bind(SleuthPlanner)
        vi.spyOn(SleuthPlanner, 'call').mockImplementationOnce(async sleuth => {
          const plan = await realCall(sleuth)
          await (await Place.findOrFail(place.id)).destroy()
          return plan
        })

        await subject(409)
      })
    })
  })
})
