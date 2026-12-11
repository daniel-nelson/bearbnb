import { useMutation, useQueryClient } from '@tanstack/react-query'
import { deleteV1GuestFavoritesById, postV1GuestFavorites } from '../api/backend/generated'
import { placeQueries } from '../api/placeQueries'
import { Button } from './Button'

type FavoritablePlace = { id: string; favorited: boolean; favoriteId: string | null }

export function FavoriteToggle({ place, className = '' }: { place: FavoritablePlace; className?: string }) {
  const queryClient = useQueryClient()
  const toggle = useMutation({
    mutationFn: async () => {
      if (place.favoriteId) {
        await deleteV1GuestFavoritesById({ path: { id: place.favoriteId }, throwOnError: true })
      } else {
        await postV1GuestFavorites({ body: { placeId: place.id }, throwOnError: true })
      }
    },
    // returning the promise keeps the button pending until the new state arrives
    onSuccess: () => queryClient.invalidateQueries({ queryKey: placeQueries.all }),
  })

  const label = toggle.isPending ? 'Saving...' : toggle.isError ? 'Retry' : place.favorited ? 'Saved' : 'Save'

  return (
    <Button
      aria-pressed={place.favorited}
      className={className}
      data-testid={`favorite-toggle-${place.id}`}
      disabled={toggle.isPending}
      onClick={() => toggle.mutate()}
      variant={place.favorited ? 'primary' : 'secondary'}
    >
      <svg
        aria-hidden="true"
        className="h-4 w-4"
        fill={place.favorited ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        viewBox="0 0 24 24"
      >
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 1 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
      </svg>
      {label}
    </Button>
  )
}
