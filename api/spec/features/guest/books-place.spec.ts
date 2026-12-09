import AppEnv from '#conf/AppEnv.js'
import Booking from '#models/Booking.js'
import createTitledPlace from '#spec/features/helpers/createTitledPlace.js'
import { submitSignUpForm } from '#spec/features/helpers/auth.js'
import { uniqueEmail } from '#spec/features/helpers/firebaseEmulator.js'
import { visit } from '@rvoh/psychic-spec-helpers'

describe('guest books a place', () => {
  const baseUrl = AppEnv.string('CLIENT_APP_HOST')

  it('books from the place detail page', async () => {
    const email = uniqueEmail()
    const place = await createTitledPlace('Creekside Cabin')

    // signed-out visitors are prompted to sign in rather than shown the form
    await visit(`/places/${place.id}`, { baseUrl })
    await expect(page).toMatchTextContent('to request these dates')
    await expect(page).toNotMatchTextContent('Book place')

    await visit('/auth', { baseUrl })
    await submitSignUpForm(email)
    await clickLink('Creekside Cabin')

    // the form defaults to a one-night stay starting today
    await clickButton('Book place')

    await expect(page).toMatchTextContent(/Booked \d{4}-\d{2}-\d{2} through/)
    const booking = await Booking.where({ place }).preload('guest', 'user').firstOrFail()
    expect(booking.guest.user.email).toEqual(email)
  })
})
