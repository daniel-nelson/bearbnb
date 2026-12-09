import AppEnv from '#conf/AppEnv.js'
import User from '#models/User.js'
import createHost from '#spec/factories/HostFactory.js'
import { submitSignUpForm } from '#spec/features/helpers/auth.js'
import { uniqueEmail } from '#spec/features/helpers/firebaseEmulator.js'
import { visit } from '@rvoh/psychic-spec-helpers'

// Signs up through the UI, gives that User a Host, and opens their places
export default async function signUpAsHost() {
  const email = uniqueEmail()
  await visit('/auth', { baseUrl: AppEnv.string('CLIENT_APP_HOST') })
  await submitSignUpForm(email)
  await expect(page).toHaveSelector('[data-testid="header-avatar"]')

  const host = await createHost({ user: await User.findOrFailBy({ email }) })
  await clickLink('Hosting')
  await expect(page).toHavePath('/host/places')

  return host
}
