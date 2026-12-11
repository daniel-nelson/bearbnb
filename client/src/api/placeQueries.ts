import { infiniteQueryOptions, queryOptions } from '@tanstack/react-query'
import {
  getV1Places,
  getV1PlacesById,
  getV1PlacesByIdAvailability,
  getV1PlacesByPlaceIdReviews,
} from './backend/generated'

// Query options live together so a key and the request it caches can't drift apart
export const placeQueries = {
  // the prefix of every place query, for invalidating them all
  all: ['places'] as const,

  list: (search: string) =>
    infiniteQueryOptions({
      queryKey: [...placeQueries.all, 'list', search],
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
      queryKey: [...placeQueries.all, 'detail', id],
      queryFn: async ({ signal }) => {
        const { data } = await getV1PlacesById({ path: { id }, signal, throwOnError: true })
        return data
      },
    }),

  availability: (id: string) =>
    queryOptions({
      queryKey: [...placeQueries.all, 'availability', id],
      queryFn: async ({ signal }) => {
        const { data } = await getV1PlacesByIdAvailability({ path: { id }, signal, throwOnError: true })
        return data
      },
    }),

  reviews: (placeId: string) =>
    infiniteQueryOptions({
      queryKey: [...placeQueries.all, 'reviews', placeId],
      queryFn: async ({ pageParam, signal }) => {
        const { data } = await getV1PlacesByPlaceIdReviews({
          path: { placeId },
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
