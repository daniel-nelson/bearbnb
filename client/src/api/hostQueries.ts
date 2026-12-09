import { infiniteQueryOptions, queryOptions } from '@tanstack/react-query'
import { getV1Host, getV1HostPlaces } from './backend/generated'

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
}
