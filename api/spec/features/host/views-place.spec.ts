import createHostPlace from '#spec/factories/HostPlaceFactory.js'
import createBedroom from '#spec/factories/Room/BedroomFactory.js'
import createTitledPlace from '#spec/features/helpers/createTitledPlace.js'
import signUpAsHost from '#spec/features/helpers/signUpAsHost.js'

describe('host views a place', () => {
  it('from their places, with its listing text and rooms', async () => {
    const host = await signUpAsHost()
    const place = await createTitledPlace('Fern Hollow')
    await createHostPlace({ host, place })
    await createBedroom({ place })

    // the places index was loaded before the Place existed
    await clickLink('View site')
    await clickLink('Hosting')
    await clickLink('Fern Hollow')

    await expect(page).toHavePath(`/host/places/${place.id}`)
    await expect(page).toMatchTextContent(/English/i)
    await expect(page).toMatchTextContent('Bedroom 1')
  })
})
