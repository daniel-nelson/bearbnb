import AppEnv from '#conf/AppEnv.js'
import User from '#models/User.js'
import { submitSignUpForm } from '#spec/features/helpers/auth.js'
import { uniqueEmail } from '#spec/features/helpers/firebaseEmulator.js'
import { visit } from '@rvoh/psychic-spec-helpers'

describe('host becomes a host', () => {
  it('through onboarding, with a profile in two languages', async () => {
    const email = uniqueEmail()
    await visit('/auth', { baseUrl: AppEnv.string('CLIENT_APP_HOST') })
    await submitSignUpForm(email)

    await clickLink('Hosting')
    await expect(page).toMatchTextContent('Become a host')

    await fillIn('#legal-name', 'Bjorn Realty')
    await fillIn('#title-en-US', 'Bjorn')
    await fillIn('#markdown-en-US', 'Cozy bear host')
    await clickButton('Add Spanish')
    await fillIn('#title-es-ES', 'Oso')
    await expect(page).toCheck('I accept the BearBnB host agreement.')
    await clickButton('Create hosting profile')

    await expect(page).toMatchTextContent('No places yet')
    const user = await User.findOrFailBy({ email })
    const host = await user.associationQuery('host').firstOrFail()
    expect(host.legalName).toEqual('Bjorn Realty')
    expect(await host.associationQuery('localizedTexts').order('locale').pluck('locale', 'title')).toEqual([
      ['en-US', 'Bjorn'],
      ['es-ES', 'Oso'],
    ])
  })
})
