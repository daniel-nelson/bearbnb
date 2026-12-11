import Place from '#models/Place.js'
import { ops } from '@rvoh/dream'
import { OpenAPI } from '@rvoh/psychic'
import { PlaceAvailabilitySerializer } from '#serializers/PlaceAvailabilitySerializer.js'
import VisitorV1BaseController from './BaseController.js'

const openApiTags = ['visitor-places']

export default class VisitorV1PlacesController extends VisitorV1BaseController {
  @OpenAPI(Place, {
    status: 200,
    tags: openApiTags,
    description: 'Place index endpoint for Visitors',
    cursorPaginate: true,
    serializerKey: 'summaryForVisitors',
    fastJsonStringify: true,
    query: {
      q: { required: false, schema: 'string' },
    },
  })
  public async index() {
    let query = Place.passthrough(this.visitorPassthrough()).preloadFor('summaryForVisitors')

    const q = this.castParam('q', 'string', { allowNull: true, maxLength: 200 })
    if (q) query = query.where({ name: ops.ilike(`%${ops.like.escape(q)}%`) })

    const places = await query.cursorPaginate({
      cursor: this.castParam('cursor', 'string', { allowNull: true }),
    })
    this.ok(places)
  }

  @OpenAPI(Place, {
    status: 200,
    tags: openApiTags,
    description: 'Place show endpoint for Visitors',
    serializerKey: 'forVisitors',
    fastJsonStringify: true,
  })
  public async show() {
    this.ok(
      await Place.passthrough(this.visitorPassthrough())
        .preloadFor('forVisitors')
        .findOrFail(this.castParam('id', 'uuid')),
    )
  }

  @OpenAPI(PlaceAvailabilitySerializer, {
    status: 200,
    tags: openApiTags,
    description: 'Place availability endpoint for Visitors',
    fastJsonStringify: true,
  })
  public async availability() {
    const place = await Place.findOrFail(this.castParam('id', 'uuid'))
    const bookings = await place.associationQuery('bookings').order('startsOn').all()

    this.ok(PlaceAvailabilitySerializer(place, bookings))
  }

  // scopes `currentLocalizedText` to the request's locale, and `currentFavorite`
  // to the signed-in Guest (a null guestId matches no Favorite)
  private visitorPassthrough() {
    return { locale: this.locale, guestId: this.currentGuest?.id ?? null }
  }
}
