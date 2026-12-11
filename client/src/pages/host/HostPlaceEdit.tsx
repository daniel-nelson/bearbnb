import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useParams } from 'react-router'
import { patchV1HostPlacesById } from '../../api/backend/generated'
import { hostQueries } from '../../api/hostQueries'
import { PlaceForm, type PlaceValues } from '../../components/host/PlaceForm'
import { QueryStatus } from '../../components/host/QueryStatus'

export default function HostPlaceEdit() {
  const { id } = useParams() as { id: string }
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const place = useQuery(hostQueries.place(id))
  const updatePlace = useMutation({
    mutationFn: (body: PlaceValues) => patchV1HostPlacesById({ path: { id }, body, throwOnError: true }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: hostQueries.all })
      await navigate(`/host/places/${id}`)
    },
  })

  return (
    <>
      <Link className="text-muted text-sm underline" to={`/host/places/${id}`}>
        Back to the place
      </Link>
      <h1 className="mt-2 mb-6 text-3xl font-semibold">Edit place</h1>

      {!place.data ? (
        <QueryStatus error={place.error} noun="place" />
      ) : (
        <PlaceForm
          defaultValues={place.data}
          failed={updatePlace.isError}
          // the form takes its starting values once, so a different place remounts it
          key={id}
          onSubmit={values => updatePlace.mutate(values)}
          pending={updatePlace.isPending}
          submitLabel="Save place"
        />
      )}
    </>
  )
}
