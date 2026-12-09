import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router'
import { hostQueries } from '../../api/hostQueries'
import { ButtonLink } from '../../components/Button'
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
            <ButtonLink to={`/host/places/${id}/edit`}>Edit place</ButtonLink>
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
