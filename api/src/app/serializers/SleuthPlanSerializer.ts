import { ObjectSerializer } from '@rvoh/dream'
import Place from '#models/Place.js'

export const SleuthStaySerializer = (stay: { place: Place; familySizes: number[] }) =>
  ObjectSerializer(stay)
    .attribute('familySizes', { openapi: 'integer[]' })
    .customAttribute('sleeps', () => stay.place.sleeps, { openapi: 'integer' })
    .rendersOne('place', { dreamClass: Place, serializerKey: 'summaryForVisitors' })

export const SleuthPlanSerializer = (plan: {
  exhaustive: boolean
  stays: { place: Place; familySizes: number[] }[]
}) =>
  ObjectSerializer(plan)
    .attribute('exhaustive', {
      openapi: {
        type: 'boolean',
        description:
          'Whether every arrangement was considered. If false, time ran out and a better plan may exist',
      },
    })
    .rendersMany('stays', { serializer: SleuthStaySerializer })
