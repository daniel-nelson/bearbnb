import { infiniteQueryOptions, queryOptions } from '@tanstack/react-query'
import {
  getV1Host,
  getV1HostPlaces,
  getV1HostPlacesById,
  getV1HostPlacesByPlaceIdRoomsById,
} from './backend/generated'

export const hostQueries = {
  all: ['host'] as const,

  // answers 404 when the signed-in User is not a Host yet
  current: () =>
    queryOptions({
      queryKey: [...hostQueries.all, 'current'],
      queryFn: async ({ signal }) => (await getV1Host({ signal, throwOnError: true })).data,
    }),

  places: () =>
    infiniteQueryOptions({
      queryKey: [...hostQueries.all, 'places'],
      queryFn: async ({ pageParam, signal }) => {
        const { data } = await getV1HostPlaces({
          query: { cursor: pageParam ?? undefined },
          signal,
          throwOnError: true,
        })
        return data
      },
      initialPageParam: null as string | null,
      getNextPageParam: page => page.cursor,
    }),

  place: (id: string) =>
    queryOptions({
      queryKey: [...hostQueries.all, 'place', id],
      queryFn: async ({ signal }) =>
        (await getV1HostPlacesById({ path: { id }, signal, throwOnError: true })).data,
    }),

  room: (placeId: string, id: string) =>
    queryOptions({
      queryKey: [...hostQueries.all, 'room', placeId, id],
      queryFn: async ({ signal }) => {
        const { data } = await getV1HostPlacesByPlaceIdRoomsById({
          path: { placeId, id },
          signal,
          throwOnError: true,
        })
        return data
      },
    }),
}
