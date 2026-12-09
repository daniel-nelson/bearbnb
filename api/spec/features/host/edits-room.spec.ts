import Room from '#models/Room.js'
import Bedroom from '#models/Room/Bedroom.js'
import createHostPlace from '#spec/factories/HostPlaceFactory.js'
import createBedroom from '#spec/factories/Room/BedroomFactory.js'
import createTitledPlace from '#spec/features/helpers/createTitledPlace.js'
import signUpAsHost from '#spec/features/helpers/signUpAsHost.js'

describe('host edits a room', () => {
  let bedroom: Bedroom
  let roomPath: string

  beforeEach(async () => {
    const host = await signUpAsHost()
    const place = await createTitledPlace('Fern Hollow')
    await createHostPlace({ host, place })
    bedroom = await createBedroom({ place, bedTypes: ['bunk', 'bunk'] })
    roomPath = `/host/places/${place.id}/rooms/${bedroom.id}`

    await clickLink('View site')
    await clickLink('Hosting')
    await clickLink('Fern Hollow')
    await clickLink('Bedroom 1')
  })

  it('keeping the beds it already had', async () => {
    await clickLink('Edit room')
    await expect(page).toHaveValue('#beds-bunk', '2')
    await fillIn('#title-en-US', 'The bunk room')
    await fillIn('#markdown-en-US', 'Two bunks')
    await clickButton('Save room')

    await expect(page).toHavePath(roomPath)
    await expect(page).toMatchTextContent('The bunk room')
    await bedroom.reload()
    expect(bedroom.bedTypes).toEqual(['bunk', 'bunk'])
  })

  it('or deleting it, after confirming', async () => {
    await clickButton('Delete room')
    await clickButton('Yes, delete')

    await expect(page).toMatchTextContent('No rooms yet.')
    expect(await Room.where({ id: bedroom.id }).exists()).toBe(false)
  })
})
