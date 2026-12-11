import AppEnv from '#conf/AppEnv.js'
import Booking from '#models/Booking.js'
import Place from '#models/Place.js'
import createBooking from '#spec/factories/BookingFactory.js'
import bookStay, { calendarDay, nextMonth } from '#spec/features/helpers/bookStay.js'
import createTitledPlace from '#spec/features/helpers/createTitledPlace.js'
import { submitSignUpForm } from '#spec/features/helpers/auth.js'
import { uniqueEmail } from '#spec/features/helpers/firebaseEmulator.js'
import { visit } from '@rvoh/psychic-spec-helpers'

describe('guest books a place', () => {
  const baseUrl = AppEnv.string('CLIENT_APP_HOST')
  let email: string
  let place: Place

  beforeEach(async () => {
    email = uniqueEmail()
    place = await createTitledPlace('Creekside Cabin')
  })

  async function signUpAndOpenPlace() {
    await visit('/auth', { baseUrl })
    await submitSignUpForm(email)
    await clickLink('Creekside Cabin')
  }

  it('books from the place detail page', async () => {
    // signed-out visitors are prompted to sign in rather than shown the form
    await visit(`/places/${place.id}`, { baseUrl })
    await expect(page).toMatchTextContent('to request these dates')
    await expect(page).toNotMatchTextContent('Book place')

    await signUpAndOpenPlace()
    await bookStay(nextMonth(10), nextMonth(12))

    const booking = await Booking.where({ place }).preload('guest', 'user').firstOrFail()
    expect(booking.guest.user.email).toEqual(email)
  })

  it('cannot pick a booked night, but can arrive or leave on the day another guest does', async () => {
    await createBooking({ place, startsOn: nextMonth(10), endsOn: nextMonth(13) })
    await signUpAndOpenPlace()
    await expect(page).toClickSelector('[aria-label="Next month"]')

    await expect(page).toHaveSelector(`${calendarDay(nextMonth(10))}[disabled]`)
    await expect(page).toHaveSelector(`${calendarDay(nextMonth(12))}[disabled]`)
    await expect(page).toHaveSelector(`${calendarDay(nextMonth(13))}:not([disabled])`)

    // leave the day the other guest arrives
    await expect(page).toClickSelector(calendarDay(nextMonth(8)))
    await expect(page).toClickSelector(calendarDay(nextMonth(10)))
    await clickButton('Book place')
    await expect(page).toMatchTextContent(`Booked ${nextMonth(8).toISO()} through ${nextMonth(10).toISO()}.`)

    // arrive the day the other guest leaves
    await expect(page).toClickSelector(calendarDay(nextMonth(13)))
    await expect(page).toClickSelector(calendarDay(nextMonth(14)))
    await clickButton('Book place')
    await expect(page).toMatchTextContent(`Booked ${nextMonth(13).toISO()} through ${nextMonth(14).toISO()}.`)

    expect(await Booking.where({ place }).count()).toEqual(3)
  })
})
