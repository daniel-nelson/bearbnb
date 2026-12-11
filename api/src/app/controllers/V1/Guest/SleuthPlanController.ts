import Place from '#models/Place.js'
import { SleuthPlanSerializer } from '#serializers/SleuthPlanSerializer.js'
import SleuthPlanner from '#services/SleuthPlanner.js'
import { ThreadPoolFullError } from '#src/utils/runInThread.js'
import { OpenAPI } from '@rvoh/psychic'
import V1GuestBaseController from './BaseController.js'

const openApiTags = ['sleuth-plan']

const MAX_FAMILIES = 30

export default class V1GuestSleuthPlanController extends V1GuestBaseController {
  @OpenAPI(SleuthPlanSerializer, {
    status: 200,
    tags: openApiTags,
    description:
      'Finds the fewest available Places that house a sleuth (a group of bear families) without splitting up a family',
    fastJsonStringify: true,
    query: {
      startsOn: { required: true, schema: 'date' },
      endsOn: { required: true, schema: 'date' },
      familySizes: {
        required: true,
        schema: {
          type: 'array',
          items: { type: 'integer', minimum: 1 },
          minItems: 1,
          maxItems: MAX_FAMILIES,
        },
      },
    },
    responses: {
      409: { description: 'A planned Place was removed while the plan was being made. Try again' },
      503: { description: 'Too many sleuths are being planned for right now. Try again shortly' },
    },
  })
  public async show() {
    const startsOn = this.castParam('startsOn', 'date')
    const endsOn = this.castParam('endsOn', 'date')
    if (endsOn <= startsOn) this.badRequest()

    const familySizes = this.castParam('familySizes', 'integer[]', { minimum: 1 })
    const plan = await this.plan({ startsOn, endsOn, familySizes })

    const places = await Place.passthrough({ locale: this.locale, guestId: this.currentGuest.id })
      .preloadFor('summaryForVisitors')
      .where({ id: plan.stays.map(stay => stay.placeId) })
      .all()

    const stays = plan.stays.flatMap(({ placeId, familySizes }) => {
      const place = places.find(place => place.id === placeId)
      return place ? [{ place, familySizes }] : []
    })

    // A Host may destroy a planned Place between planning and the reload above
    if (stays.length < plan.stays.length) this.conflict()

    this.ok(SleuthPlanSerializer({ exhaustive: plan.exhaustive, stays }))
  }

  private async plan(sleuth: Parameters<typeof SleuthPlanner.call>[0]) {
    try {
      return await SleuthPlanner.call(sleuth)
    } catch (error) {
      if (error instanceof ThreadPoolFullError) this.serviceUnavailable()
      throw error
    }
  }
}
