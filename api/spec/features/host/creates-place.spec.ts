import Place from '#models/Place.js'
import signUpAsHost from '#spec/features/helpers/signUpAsHost.js'

describe('host creates a place', () => {
  it('with text in English and Spanish', async () => {
    const host = await signUpAsHost()

    await clickLink('New place')
    await fillIn('#place-name', 'Fern Hollow')
    await select('#place-style', 'treehouse')
    await fillIn('#place-sleeps', '3')
    await fillIn('#title-en-US', 'Fern Hollow Treehouse')
    await fillIn('#markdown-en-US', 'High among the ferns')
    await clickButton('Add Spanish')
    await fillIn('#title-es-ES', 'Casa del árbol')
    await clickButton('Create place')

    await expect(page).toNotHavePath('/host/places/new')
    const place = await Place.findOrFailBy({ name: 'Fern Hollow' })
    await expect(page).toHavePath(`/host/places/${place.id}`)
    expect([place.style, place.sleeps]).toEqual(['treehouse', 3])
    expect(await host.associationQuery('places').all()).toMatchDreamModels([place])
    expect(await place.associationQuery('localizedTexts').order('locale').pluck('locale', 'title')).toEqual([
      ['en-US', 'Fern Hollow Treehouse'],
      ['es-ES', 'Casa del árbol'],
    ])
  })
})
