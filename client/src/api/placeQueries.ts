import { infiniteQueryOptions, queryOptions } from '@tanstack/react-query'
import { getV1Places, getV1PlacesById } from './backend/generated'

// Query options live together so a key and the request it caches can't drift apart
export const placeQueries = {
  list: (search: string) =>
    infiniteQueryOptions({
      queryKey: ['places', 'list', search],
      queryFn: async ({ pageParam, signal }) => {
        const { data } = await getV1Places({
          query: { q: search || undefined, cursor: pageParam ?? undefined },
          signal,
          throwOnError: true,
        })
        return data
      },
      initialPageParam: null as string | null,
      getNextPageParam: page => page.cursor,
    }),

  detail: (id: string) =>
    queryOptions({
      queryKey: ['places', 'detail', id],
      queryFn: async ({ signal }) => {
        const { data } = await getV1PlacesById({ path: { id }, signal, throwOnError: true })
        return data
      },
    }),
}
