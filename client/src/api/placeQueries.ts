import { infiniteQueryOptions } from '@tanstack/react-query'
import { getV1Places } from './backend/generated'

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
}
