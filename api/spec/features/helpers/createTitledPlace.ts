import Place from '#models/Place.js'
import createPlace from '#spec/factories/PlaceFactory.js'
import { UpdateableProperties } from '@rvoh/dream/types'

// A Place whose name (searched) and English title (displayed) are the same
export default async function createTitledPlace(title: string, attrs: UpdateableProperties<Place> = {}) {
  const place = await createPlace({ name: title, ...attrs })
  const localizedText = await place.associationQuery('localizedTexts').firstOrFail()
  await localizedText.update({ title })

  return place
}
