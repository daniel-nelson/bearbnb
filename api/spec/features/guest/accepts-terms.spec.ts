import AppEnv from '#conf/AppEnv.js'
import Favorite from '#models/Favorite.js'
import User from '#models/User.js'
import createTitledPlace from '#spec/features/helpers/createTitledPlace.js'
import { PASSWORD, submitSignInForm } from '#spec/features/helpers/auth.js'
import { createEmulatorAccount, uniqueEmail } from '#spec/features/helpers/firebaseEmulator.js'
import { visit } from '@rvoh/psychic-spec-helpers'

describe('guest accepts the terms of service', () => {
  it('must do so before saving a place', async () => {
    const place = await createTitledPlace('Thornbush Retreat')
    const toggle = `[data-testid="favorite-toggle-${place.id}"]`

    // a Firebase account that signs in without ever signing up to BearBnB
    const email = uniqueEmail()
    await createEmulatorAccount(email, PASSWORD)
    await visit('/auth', { baseUrl: AppEnv.string('CLIENT_APP_HOST') })
    await submitSignInForm(email)
    await expect(page).toHaveSelector('[data-testid="header-avatar"]')

    await expect(page).toClickSelector(toggle)

    await expect(page).toMatchTextContent('Accept the terms to continue')
    expect(await Favorite.where({ place }).exists()).toBe(false)

    await clickButton('Accept terms')

    await expect(page).toNotHaveSelector('dialog')
    expect((await User.findOrFailBy({ email })).tosAcceptedAt).not.toBeNull()

    // the toggle offers a retry after the refusal
    await expect(page).toClickSelector(toggle)
    await expect(page).toHaveSelector(`${toggle}[aria-pressed="true"]`)
    expect(await Favorite.where({ place }).exists()).toBe(true)
  })
})
