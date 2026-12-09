import AppEnv from '#conf/AppEnv.js'
import Favorite from '#models/Favorite.js'
import Place from '#models/Place.js'
import createTitledPlace from '#spec/features/helpers/createTitledPlace.js'
import { submitSignInForm, submitSignUpForm } from '#spec/features/helpers/auth.js'
import { uniqueEmail } from '#spec/features/helpers/firebaseEmulator.js'
import { visit } from '@rvoh/psychic-spec-helpers'

describe('guest manages favorites', () => {
  const baseUrl = AppEnv.string('CLIENT_APP_HOST')
  let email: string
  let place: Place
  let toggle: string

  beforeEach(async () => {
    email = uniqueEmail()
    place = await createTitledPlace('Fern Valley Burrow')
    toggle = `[data-testid="favorite-toggle-${place.id}"]`
  })

  async function signUpAndSave() {
    await visit('/auth', { baseUrl })
    await submitSignUpForm(email)
    await expect(page).toClickSelector(toggle)
    await expect(page).toHaveSelector(`${toggle}[aria-pressed="true"]`)
  }

  it('saves a place from the index and removes it from detail', async () => {
    await visit('/', { baseUrl })
    await expect(page).toMatchTextContent('Fern Valley Burrow')
    await expect(page).toNotHaveSelector(toggle)

    await signUpAndSave()
    const favorite = await Favorite.where({ place }).preload('guest', 'user').firstOrFail()
    expect(favorite.guest.user.email).toEqual(email)

    await clickLink('Fern Valley Burrow')
    await expect(page).toHavePath(`/places/${place.id}`)
    await expect(page).toClickSelector(`${toggle}[aria-pressed="true"]`)

    await expect(page).toHaveSelector(`${toggle}[aria-pressed="false"]`)
    expect(await Favorite.find(favorite.id)).toBeNull()
  })

  // The pages are cached while signed out, so signing in must discard them
  it('sees their saved places on pages they already visited signed out', async () => {
    await signUpAndSave()

    // reloading drops the in-memory session of the feature specs
    await visit(`/places/${place.id}`, { baseUrl })
    await expect(page).toMatchTextContent('Fern Valley Burrow')
    await expect(page).toNotHaveSelector(toggle)

    await clickLink('All places')
    await clickLink('Sign in')
    await submitSignInForm(email)

    await expect(page).toHaveSelector(`${toggle}[aria-pressed="true"]`)
    await clickLink('Fern Valley Burrow')
    await expect(page).toHavePath(`/places/${place.id}`)
    await expect(page).toHaveSelector(`${toggle}[aria-pressed="true"]`)
  })
})
