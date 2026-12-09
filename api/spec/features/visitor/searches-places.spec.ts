import AppEnv from '#conf/AppEnv.js'
import createTitledPlace from '#spec/features/helpers/createTitledPlace.js'
import { visit } from '@rvoh/psychic-spec-helpers'

describe('visitor searches places', () => {
  it('filters places through the search form', async () => {
    await createTitledPlace('Riverbend Cabin')
    await createTitledPlace('High Branch Treehouse')

    await visit('/', { baseUrl: AppEnv.string('CLIENT_APP_HOST') })
    await expect(page).toMatchTextContent('High Branch Treehouse')

    await fillIn('#place-search', 'river')
    await clickButton('Search')

    await expect(page).toMatchTextContent('Riverbend Cabin')
    await expect(page).toNotMatchTextContent('High Branch Treehouse')
  })
})
