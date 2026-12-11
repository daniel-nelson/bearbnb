import AppEnv from '#conf/AppEnv.js'
import Place from '#models/Place.js'
import Room from '#models/Room.js'
import User from '#models/User.js'
import { submitSignUpForm } from '#spec/features/helpers/auth.js'
import { uniqueEmail } from '#spec/features/helpers/firebaseEmulator.js'
import { visit } from '@rvoh/psychic-spec-helpers'

describe('host manages their listings', () => {
  it('from becoming a host to deleting what they listed', async () => {
    const email = uniqueEmail()
    await visit('/auth', { baseUrl: AppEnv.string('CLIENT_APP_HOST') })
    await submitSignUpForm(email)

    // becomes a host
    await clickLink('Hosting')
    await fillIn('#legal-name', 'Bjorn Realty')
    await fillIn('#title-en-US', 'Bjorn')
    await fillIn('#markdown-en-US', 'Cozy bear host')
    await expect(page).toCheck('I accept the BearBnB host agreement.')
    await clickButton('Create hosting profile')

    // creates a place
    await clickLink('New place')
    await fillIn('#place-name', 'Fern Hollow')
    await fillIn('#place-sleeps', '3')
    await fillIn('#title-en-US', 'Fern Hollow Treehouse')
    await fillIn('#markdown-en-US', 'High among the ferns')
    await clickButton('Create place')
    await expect(page).toMatchTextContent('No rooms yet.')

    // finds it in their places
    await clickLink('Your places')
    await clickLink('Fern Hollow')

    // adds a room
    await clickLink('New room')
    await select('#room-type', 'Kitchen')
    await expect(page).toCheck('Oven')
    await fillIn('#title-en-US', 'Galley')
    await fillIn('#markdown-en-US', 'Small but mighty')
    await clickButton('Create room')
    await expect(page).toMatchTextContent('Galley')

    // translates the room, then the place
    await clickLink('Edit room')
    await clickButton('Add Spanish')
    await fillIn('#title-es-ES', 'Cocina')
    await clickButton('Save room')
    await expect(page).toMatchTextContent('Cocina')

    await clickLink('Back to the place')
    await clickLink('Edit place')
    await clickButton('Add Spanish')
    await fillIn('#title-es-ES', 'Casa del árbol')
    await clickButton('Save place')
    await expect(page).toMatchTextContent('Casa del árbol')

    const user = await User.findOrFailBy({ email })
    const host = await user.associationQuery('host').firstOrFail()
    const place = await host.associationQuery('places').firstOrFail()
    const room = await Room.where({ place }).firstOrFail()
    expect(await room.associationQuery('localizedTexts').order('locale').pluck('title')).toEqual([
      'Galley',
      'Cocina',
    ])

    // deletes the room, then the place
    await clickLink('Kitchen 1')
    await clickButton('Delete room')
    await clickButton('Yes, delete')
    await expect(page).toMatchTextContent('No rooms yet.')
    expect(await Room.where({ id: room.id }).exists()).toBe(false)

    await clickButton('Delete place')
    await clickButton('Yes, delete')
    await expect(page).toMatchTextContent('No places yet')
    expect(await Place.where({ id: place.id }).exists()).toBe(false)
  })
})
