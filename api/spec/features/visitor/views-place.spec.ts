import AppEnv from '#conf/AppEnv.js'
import createBedroom from '#spec/factories/Room/BedroomFactory.js'
import createTitledPlace from '#spec/features/helpers/createTitledPlace.js'
import { visit } from '@rvoh/psychic-spec-helpers'

describe('visitor views a place', () => {
  it('opens place detail from the index', async () => {
    const place = await createTitledPlace('Mossy Hollow Den', { sleeps: 4, style: 'cabin' })
    const bedroom = await createBedroom({ place })
    await (await bedroom.associationQuery('localizedTexts').firstOrFail()).update({ title: 'Loft bedroom' })

    await visit('/', { baseUrl: AppEnv.string('CLIENT_APP_HOST') })
    await clickLink('Mossy Hollow Den')

    await expect(page).toHavePath(`/places/${place.id}`)
    await expect(page).toMatchTextContent('Loft bedroom')
    await expect(page).toMatchTextContent(/Sleeps\s+4/)
  })
})
