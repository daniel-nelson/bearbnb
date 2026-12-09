import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useParams } from 'react-router'
import { patchV1HostPlacesByPlaceIdRoomsById } from '../../api/backend/generated'
import { hostQueries } from '../../api/hostQueries'
import { QueryStatus } from '../../components/host/QueryStatus'
import { RoomForm, type RoomValues } from '../../components/host/RoomForm'

export default function HostRoomEdit() {
  const { placeId, id } = useParams() as { placeId: string; id: string }
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const room = useQuery(hostQueries.room(placeId, id))
  const updateRoom = useMutation({
    // the type is fixed once a Room exists, and the endpoint does not accept it
    mutationFn: (values: RoomValues) => {
      const body: Partial<RoomValues> = { ...values }
      delete body.type
      return patchV1HostPlacesByPlaceIdRoomsById({
        path: { placeId, id },
        body: body as Omit<RoomValues, 'type'>,
        throwOnError: true,
      })
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: hostQueries.all })
      await navigate(`/host/places/${placeId}/rooms/${id}`)
    },
  })

  return (
    <>
      <Link className="text-muted text-sm underline" to={`/host/places/${placeId}/rooms/${id}`}>
        Back to the room
      </Link>
      <h1 className="mt-2 mb-6 text-3xl font-semibold">Edit room</h1>

      {!room.data ? (
        <QueryStatus error={room.error} noun="room" />
      ) : (
        <RoomForm
          defaultValues={room.data}
          failed={updateRoom.isError}
          key={id}
          onSubmit={values => updateRoom.mutate(values)}
          pending={updateRoom.isPending}
          submitLabel="Save room"
        />
      )}
    </>
  )
}
