import AppEnv from '#conf/AppEnv.js'
import Place from '#models/Place.js'
import Review from '#models/Review.js'
import bookStay, { nextMonth } from '#spec/features/helpers/bookStay.js'
import createTitledPlace from '#spec/features/helpers/createTitledPlace.js'
import { submitSignUpForm } from '#spec/features/helpers/auth.js'
import { uniqueEmail } from '#spec/features/helpers/firebaseEmulator.js'
import { visit } from '@rvoh/psychic-spec-helpers'

describe('guest reviews a place', () => {
  let place: Place

  beforeEach(async () => {
    place = await createTitledPlace('Creekside Cabin')

    await visit('/auth', { baseUrl: AppEnv.string('CLIENT_APP_HOST') })
    await submitSignUpForm(uniqueEmail())
    await clickLink('Creekside Cabin')
    await bookStay(nextMonth(10), nextMonth(12))
  })

  async function submitReview(body: string) {
    await fillIn('#review-rating', '4')
    await fillIn('#review-body', body)
    await clickButton('Save review')

    await expect(page).toMatchTextContent('Reviewed Creekside Cabin.')
    // and it joins the public reviews
    await expect(page).toMatchTextContent(/4 out of 5/i)
    await expect(page).toMatchTextContent(body)
    const review = await Review.preload('booking').firstOrFail()
    expect(review.booking.placeId).toEqual(place.id)
    expect(review.rating).toEqual(4)
  }

  it('immediately after booking it', async () => {
    await submitReview('Cozy stay with excellent creek access.')
  })

  it('on a later visit', async () => {
    await clickLink('All places')
    await clickLink('Creekside Cabin')

    await submitReview('Returned to write up this creekside gem.')
  })
})
