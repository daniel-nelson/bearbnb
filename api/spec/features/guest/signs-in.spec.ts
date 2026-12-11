import AppEnv from '#conf/AppEnv.js'
import User from '#models/User.js'
import { PASSWORD, submitSignInForm } from '#spec/features/helpers/auth.js'
import { createEmulatorAccount, uniqueEmail } from '#spec/features/helpers/firebaseEmulator.js'
import { visit } from '@rvoh/psychic-spec-helpers'

describe('guest signs in', () => {
  it('returns to BearBnB with their Firebase account', async () => {
    const email = uniqueEmail()
    await createEmulatorAccount(email, PASSWORD)

    await visit('/auth', { baseUrl: AppEnv.string('CLIENT_APP_HOST') })
    await submitSignInForm(email)

    await expect(page).toHaveSelector('[data-testid="header-avatar"]')
    expect(await User.where({ email }).exists()).toBe(true)
  })
})
