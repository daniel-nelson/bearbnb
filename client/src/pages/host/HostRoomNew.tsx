import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useParams } from 'react-router'
import { postV1HostPlacesByPlaceIdRooms } from '../../api/backend/generated'
import { hostQueries } from '../../api/hostQueries'
import { QueryStatus } from '../../components/host/QueryStatus'
import { RoomForm, type RoomValues } from '../../components/host/RoomForm'

export default function HostRoomNew() {
  const { placeId } = useParams() as { placeId: string }
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const place = useQuery(hostQueries.place(placeId))
  const createRoom = useMutation({
    mutationFn: async (body: RoomValues) =>
      (await postV1HostPlacesByPlaceIdRooms({ path: { placeId }, body, throwOnError: true })).data,
    onSuccess: async room => {
      await queryClient.invalidateQueries({ queryKey: hostQueries.all })
      await navigate(`/host/places/${placeId}/rooms/${room.id}`)
    },
  })

  return (
    <>
      <Link className="text-muted text-sm underline" to={`/host/places/${placeId}`}>
        Back to the place
      </Link>

      {!place.data ? (
        <div className="mt-4">
          <QueryStatus error={place.error} noun="place" />
        </div>
      ) : (
        <>
          <h1 className="mt-2 mb-6 text-3xl font-semibold break-words">New room at {place.data.name}</h1>
          <RoomForm
            failed={createRoom.isError}
            onSubmit={values => createRoom.mutate(values)}
            pending={createRoom.isPending}
            submitLabel="Create room"
          />
        </>
      )}
    </>
  )
}
