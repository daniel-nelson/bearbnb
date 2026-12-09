import Room from '#models/Room.js'
import Bedroom from '#models/Room/Bedroom.js'
import createHostPlace from '#spec/factories/HostPlaceFactory.js'
import createTitledPlace from '#spec/features/helpers/createTitledPlace.js'
import signUpAsHost from '#spec/features/helpers/signUpAsHost.js'

describe('host creates a room', () => {
  it('with several beds of one type', async () => {
    const host = await signUpAsHost()
    const place = await createTitledPlace('Fern Hollow')
    await createHostPlace({ host, place })
    await clickLink('View site')
    await clickLink('Hosting')
    await clickLink('Fern Hollow')

    await clickLink('New room')
    await select('#room-type', 'Bedroom')
    await fillIn('#beds-bunk', '2')
    await fillIn('#beds-queen', '1')
    await fillIn('#title-en-US', 'Bunk room')
    await fillIn('#markdown-en-US', 'Sleeps a litter of cubs')
    await clickButton('Create room')

    await expect(page).toNotHavePath(`/host/places/${place.id}/rooms/new`)
    const room = (await Room.where({ place }).firstOrFail()) as Bedroom
    await expect(page).toHavePath(`/host/places/${place.id}/rooms/${room.id}`)
    expect(room.bedTypes).toEqual(['bunk', 'bunk', 'queen'])
  })
})
