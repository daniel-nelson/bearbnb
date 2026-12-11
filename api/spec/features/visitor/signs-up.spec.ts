import AppEnv from '#conf/AppEnv.js'
import { CURRENT_TOS_VERSION } from '#conf/termsOfService.js'
import User from '#models/User.js'
import { PASSWORD, submitSignUpForm } from '#spec/features/helpers/auth.js'
import { uniqueEmail } from '#spec/features/helpers/firebaseEmulator.js'
import { visit } from '@rvoh/psychic-spec-helpers'

describe('visitor signs up', () => {
  beforeEach(async () => {
    await visit('/auth', { baseUrl: AppEnv.string('CLIENT_APP_HOST') })
  })

  it('becomes a guest whose consent to the terms is recorded', async () => {
    const email = uniqueEmail()

    await submitSignUpForm(email)

    await expect(page).toHaveSelector('[data-testid="header-avatar"]')
    const user = await User.findOrFailBy({ email })
    expect(user.tosVersion).toEqual(CURRENT_TOS_VERSION)
    expect(user.tosAcceptedAt).not.toBeNull()
    expect(await user.associationQuery('guest').count()).toEqual(1)
  })

  it('must accept the terms of service first', async () => {
    const email = uniqueEmail()

    await fillIn('#name', 'No Terms')
    await fillIn('#email', email)
    await fillIn('#password', PASSWORD)
    await expect(page).toClickSelector('[data-testid="auth-submit"]')

    await expect(page).toMatchTextContent('Please accept the terms of service')
    expect(await User.where({ email }).exists()).toBe(false)
  })
})
