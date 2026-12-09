import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useParams } from 'react-router'
import {
  deleteV1HostPlacesByPlaceIdRoomsById,
  type GetV1HostPlacesByPlaceIdRoomsByIdResponses,
} from '../../api/backend/generated'
import { hostQueries } from '../../api/hostQueries'
import { Button, ButtonLink } from '../../components/Button'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { LocalizedTextList } from '../../components/host/LocalizedTextList'
import { QueryStatus } from '../../components/host/QueryStatus'
import { APPLIANCE_LABELS, BATH_OR_SHOWER_STYLE_LABELS, BED_TYPE_LABELS, ROOM_TYPE_LABELS } from '../../lib/labels'
import { DEFAULT_LOCALE } from '../../lib/localizedTexts'

type Room = GetV1HostPlacesByPlaceIdRoomsByIdResponses[200]

export default function HostRoomShow() {
  const { placeId, id } = useParams() as { placeId: string; id: string }
  const room = useQuery(hostQueries.room(placeId, id))

  return (
    <>
      <Link className="text-muted text-sm underline" to={`/host/places/${placeId}`}>
        Back to the place
      </Link>
      {!room.data ? (
        <div className="mt-4">
          <QueryStatus error={room.error} noun="room" />
        </div>
      ) : (
        <RoomDetail placeId={placeId} room={room.data} />
      )}
    </>
  )
}

function RoomDetail({ placeId, room }: { placeId: string; room: Room }) {
  const title =
    room.localizedTexts.find(text => text.locale === DEFAULT_LOCALE)?.title || ROOM_TYPE_LABELS[room.type]
  const details = roomDetails(room)

  return (
    <>
      <div className="mt-2 mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-muted text-sm font-medium tracking-[0.12em] uppercase">{ROOM_TYPE_LABELS[room.type]}</p>
          <h1 className="text-3xl font-semibold break-words">{title}</h1>
        </div>
        <div className="flex gap-2">
          <ButtonLink to={`/host/places/${placeId}/rooms/${room.id}/edit`}>Edit room</ButtonLink>
          <DeleteRoom id={room.id} placeId={placeId} title={title} />
        </div>
      </div>

      {details.length > 0 && (
        <ul className="mb-8 flex flex-wrap gap-2">
          {details.map((detail, index) => (
            <li className="border-line text-ink-soft border bg-white px-3 py-2 text-sm" key={index}>
              {detail}
            </li>
          ))}
        </ul>
      )}

      <LocalizedTextList localizedTexts={room.localizedTexts} />
    </>
  )
}

function roomDetails(room: Room): string[] {
  switch (room.type) {
    case 'Bathroom':
      return room.bathOrShowerStyle ? [BATH_OR_SHOWER_STYLE_LABELS[room.bathOrShowerStyle]] : []
    case 'Bedroom':
      return room.bedTypes.map(bedType => BED_TYPE_LABELS[bedType])
    case 'Kitchen':
      return room.appliances.map(appliance => APPLIANCE_LABELS[appliance])
    case 'Den':
    case 'LivingRoom':
      return []
    default: {
      const _never: never = room
      throw new Error(`Unhandled room type: ${String(_never)}`)
    }
  }
}

function DeleteRoom({ placeId, id, title }: { placeId: string; id: string; title: string }) {
  const [confirming, setConfirming] = useState(false)
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const destroy = useMutation({
    mutationFn: () => deleteV1HostPlacesByPlaceIdRoomsById({ path: { placeId, id }, throwOnError: true }),
    onSuccess: async () => {
      // leave first, so nothing refetches the Room that is gone
      await navigate(`/host/places/${placeId}`)
      queryClient.removeQueries({ queryKey: hostQueries.room(placeId, id).queryKey })
      await queryClient.invalidateQueries({ queryKey: hostQueries.all })
    },
  })

  return (
    <>
      <Button
        onClick={() => {
          destroy.reset()
          setConfirming(true)
        }}
        variant="danger"
      >
        Delete room
      </Button>
      {confirming && (
        <ConfirmDialog
          confirmLabel="Yes, delete"
          failed={destroy.isError}
          onCancel={() => setConfirming(false)}
          onConfirm={() => destroy.mutate()}
          pending={destroy.isPending}
          title={`Delete ${title}?`}
        >
          This removes the room from your place.
        </ConfirmDialog>
      )}
    </>
  )
}
