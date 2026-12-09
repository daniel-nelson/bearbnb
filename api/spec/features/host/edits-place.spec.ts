import Place from '#models/Place.js'
import createHostPlace from '#spec/factories/HostPlaceFactory.js'
import createTitledPlace from '#spec/features/helpers/createTitledPlace.js'
import signUpAsHost from '#spec/features/helpers/signUpAsHost.js'

describe('host edits a place', () => {
  let place: Place

  beforeEach(async () => {
    const host = await signUpAsHost()
    place = await createTitledPlace('Fern Hollow')
    await createHostPlace({ host, place })

    await clickLink('View site')
    await clickLink('Hosting')
    await clickLink('Fern Hollow')
  })

  it('changing its details and adding a language', async () => {
    await clickLink('Edit place')
    await fillIn('#place-name', 'Moss Hollow')
    await fillIn('#markdown-en-US', 'Now mossier')
    await clickButton('Add Spanish')
    await fillIn('#title-es-ES', 'Hueco de musgo')
    await clickButton('Save place')

    await expect(page).toHavePath(`/host/places/${place.id}`)
    await expect(page).toMatchTextContent('Hueco de musgo')
    await place.reload()
    expect(place.name).toEqual('Moss Hollow')
  })

  it('or deleting it, after confirming', async () => {
    await clickButton('Delete place')
    await expect(page).toMatchTextContent('Delete Fern Hollow?')
    await clickButton('Yes, delete')

    await expect(page).toHavePath('/host/places')
    await expect(page).toMatchTextContent('No places yet')
    expect(await Place.where({ id: place.id }).exists()).toBe(false)
  })
})
