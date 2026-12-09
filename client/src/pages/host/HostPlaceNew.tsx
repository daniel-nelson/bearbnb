import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router'
import { postV1HostPlaces } from '../../api/backend/generated'
import { hostQueries } from '../../api/hostQueries'
import { PlaceForm, type PlaceValues } from '../../components/host/PlaceForm'

export default function HostPlaceNew() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const createPlace = useMutation({
    mutationFn: async (body: PlaceValues) => (await postV1HostPlaces({ body, throwOnError: true })).data,
    onSuccess: async place => {
      await queryClient.invalidateQueries({ queryKey: hostQueries.all })
      await navigate(`/host/places/${place.id}`)
    },
  })

  return (
    <>
      <Link className="text-muted text-sm underline" to="/host/places">
        Your places
      </Link>
      <h1 className="mt-2 mb-6 text-3xl font-semibold">New place</h1>
      <PlaceForm
        failed={createPlace.isError}
        onSubmit={values => createPlace.mutate(values)}
        pending={createPlace.isPending}
        submitLabel="Create place"
      />
    </>
  )
}
