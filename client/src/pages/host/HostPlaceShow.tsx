import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useParams } from 'react-router'
import { deleteV1HostPlacesById } from '../../api/backend/generated'
import { hostQueries } from '../../api/hostQueries'
import { Button, ButtonLink } from '../../components/Button'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { LocalizedTextList } from '../../components/host/LocalizedTextList'
import { QueryStatus } from '../../components/host/QueryStatus'
import { Notice } from '../../components/Notice'
import { PLACE_STYLE_LABELS, ROOM_TYPE_LABELS } from '../../lib/labels'

export default function HostPlaceShow() {
  const { id } = useParams() as { id: string }
  const place = useQuery(hostQueries.place(id))

  return (
    <>
      <Link className="text-muted text-sm underline" to="/host/places">
        Your places
      </Link>

      {!place.data ? (
        <div className="mt-4">
          <QueryStatus error={place.error} noun="place" />
        </div>
      ) : (
        <>
          <div className="mt-2 mb-6 flex flex-wrap items-end justify-between gap-4">
            <h1 className="text-3xl font-semibold break-words">{place.data.name}</h1>
            <div className="flex gap-2">
              <ButtonLink to={`/host/places/${id}/edit`}>Edit place</ButtonLink>
              <DeletePlace id={id} name={place.data.name} />
            </div>
          </div>

          <dl className="border-line grid grid-cols-2 border bg-white">
            <div className="border-line border-r p-4">
              <dt className="text-muted text-sm font-medium">Style</dt>
              <dd className="mt-2 text-lg font-semibold">{PLACE_STYLE_LABELS[place.data.style]}</dd>
            </div>
            <div className="p-4">
              <dt className="text-muted text-sm font-medium">Sleeps</dt>
              <dd className="mt-2 text-lg font-semibold">{place.data.sleeps}</dd>
            </div>
          </dl>

          <h2 className="mt-10 mb-4 text-2xl font-semibold">Listing text</h2>
          <LocalizedTextList localizedTexts={place.data.localizedTexts} />

          <div className="mt-10 mb-4 flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-2xl font-semibold">Rooms</h2>
            <ButtonLink to={`/host/places/${id}/rooms/new`} variant="primary">
              New room
            </ButtonLink>
          </div>
          {place.data.rooms.length === 0 ? (
            <Notice>No rooms yet.</Notice>
          ) : (
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {place.data.rooms.map(room => (
                <li className="border-line hover:border-line-strong border bg-white" key={room.id}>
                  <Link className="block p-4 font-semibold" to={`/host/places/${id}/rooms/${room.id}`}>
                    {ROOM_TYPE_LABELS[room.type]} {room.position}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </>
  )
}

function DeletePlace({ id, name }: { id: string; name: string }) {
  const [confirming, setConfirming] = useState(false)
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const destroy = useMutation({
    mutationFn: () => deleteV1HostPlacesById({ path: { id }, throwOnError: true }),
    onSuccess: async () => {
      // leave first, so nothing refetches the Place that is gone
      await navigate('/host/places')
      queryClient.removeQueries({ queryKey: hostQueries.place(id).queryKey })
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
        Delete place
      </Button>
      {confirming && (
        <ConfirmDialog
          confirmLabel="Yes, delete"
          failed={destroy.isError}
          onCancel={() => setConfirming(false)}
          onConfirm={() => destroy.mutate()}
          pending={destroy.isPending}
          title={`Delete ${name}?`}
        >
          This removes the place and its rooms from BearBnB.
        </ConfirmDialog>
      )}
    </>
  )
}
