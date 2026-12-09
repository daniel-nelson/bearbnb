import { OpenAPI } from '@rvoh/psychic'
import { DreamParamSafeColumnNames } from '@rvoh/dream/types'
import pg from 'pg'
import V1GuestBaseController from './BaseController.js'
import Booking from '#models/Booking.js'
import Place from '#models/Place.js'

const openApiTags = ['bookings']

const paramSafeColumns: DreamParamSafeColumnNames<Booking>[] = ['startsOn', 'endsOn']

export default class V1GuestBookingsController extends V1GuestBaseController {
  @OpenAPI(Booking, {
    status: 200,
    tags: openApiTags,
    description: 'Paginated index of Bookings',
    cursorPaginate: true,
    serializerKey: 'summary',
    fastJsonStringify: true,
  })
  public async index() {
    const bookings = await this.currentGuest
      .associationQuery('bookings')
      .preloadFor('summary')
      .cursorPaginate({ cursor: this.castParam('cursor', 'string', { allowNull: true }) })
    this.ok(bookings)
  }

  @OpenAPI(Booking, {
    status: 201,
    tags: openApiTags,
    description: 'Create a Booking',
    fastJsonStringify: true,
    requestBody: {
      params: paramSafeColumns,
      including: ['placeId'],
    },
  })
  public async create() {
    const place = await this.place()
    let booking: Booking

    try {
      booking = await this.currentGuest.createAssociation('bookings', {
        ...this.extractParams(Booking, paramSafeColumns),
        place,
      })
    } catch (error) {
      return this.conflictIfDatesAreTaken(error)
    }

    if (booking.isPersisted) booking = await booking.loadFor('default').execute()
    this.created(booking)
  }

  @OpenAPI(Booking, {
    status: 204,
    tags: openApiTags,
    description: 'Update a Booking',
    fastJsonStringify: true,
    requestBody: {
      params: paramSafeColumns,
      including: ['placeId'],
    },
  })
  public async update() {
    const booking = await this.booking()
    const place = await this.place()

    try {
      await booking.update({ ...this.extractParams(Booking, paramSafeColumns), place })
    } catch (error) {
      return this.conflictIfDatesAreTaken(error)
    }

    this.noContent()
  }

  @OpenAPI({
    status: 204,
    tags: openApiTags,
    description: 'Destroy a Booking',
    fastJsonStringify: true,
  })
  public async destroy() {
    const booking = await this.booking()
    await booking.destroy()
    this.noContent()
  }

  private async booking() {
    return await this.currentGuest
      .associationQuery('bookings')
      .preloadFor('default')
      .findOrFail(this.castParam('id', 'uuid'))
  }

  private async place() {
    return await Place.findOrFail(this.castParam('placeId', 'uuid'))
  }

  // Only the database can rule out overlapping Bookings (two requests may both
  // find the dates free), so the exclusion constraint's error is the answer
  private conflictIfDatesAreTaken(error: unknown) {
    if (!(error instanceof pg.DatabaseError && error.constraint === 'bookings_no_overlapping_active_dates'))
      throw error

    this.conflict('Booking dates are unavailable')
  }
}
