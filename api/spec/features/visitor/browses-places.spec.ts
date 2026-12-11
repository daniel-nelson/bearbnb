import AppEnv from '#conf/AppEnv.js'
import createTitledPlace from '#spec/features/helpers/createTitledPlace.js'
import { visit } from '@rvoh/psychic-spec-helpers'

describe('visitor browses places', () => {
  const baseUrl = AppEnv.string('CLIENT_APP_HOST')

  it('sees places loaded from the Psychic API', async () => {
    await createTitledPlace('Mossy Hollow Den')
    await createTitledPlace('Cedar Ridge Cabin')

    await visit('/', { baseUrl })

    await expect(page).toMatchTextContent('Available places')
    await expect(page).toMatchTextContent('Mossy Hollow Den')
    await expect(page).toMatchTextContent('Cedar Ridge Cabin')
  })

  it('is told when there are no places', async () => {
    await visit('/', { baseUrl })

    await expect(page).toMatchTextContent('No places are available yet.')
  })
})
