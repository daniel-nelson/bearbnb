import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router'
import { placeQueries } from '../api/placeQueries'
import { AppShell } from '../components/AppShell'
import { BookingForm } from '../components/BookingForm'
import { ButtonLink } from '../components/Button'
import { FavoriteToggle } from '../components/FavoriteToggle'
import { Notice } from '../components/Notice'
import { ReviewForm } from '../components/ReviewForm'
import { Reviews } from '../components/Reviews'
import { RoomCard } from '../components/RoomCard'
import { SiteHeader } from '../components/SiteHeader'
import { useSession } from '../lib/session'

export default function PlaceDetail() {
  const { id } = useParams() as { id: string }
  const place = useQuery(placeQueries.detail(id))
  const user = useSession(session => session.user)

  return (
    <AppShell>
      <SiteHeader right={<ButtonLink to="/">All places</ButtonLink>} />

      {place.isPending ? (
        <Notice className="mt-10">Loading place...</Notice>
      ) : !place.data ? (
        <Notice className="mt-10" tone="error">
          This place is not available right now.
        </Notice>
      ) : (
        <section className="py-10 lg:grid lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-10 lg:py-14">
          <div className="min-w-0">
            <h1 className="max-w-3xl text-4xl leading-[1.06] font-semibold break-words sm:text-6xl">
              {place.data.title}
            </h1>

            {place.data.rooms.length > 0 && (
              <section className="border-line mt-10 border-t pt-8">
                <h2 className="mb-6 text-3xl font-semibold">Rooms</h2>
                <ul className="grid gap-3 md:grid-cols-2">
                  {place.data.rooms.map(room => (
                    <RoomCard key={room.id} room={room} />
                  ))}
                </ul>
              </section>
            )}

            <Reviews placeId={place.data.id} />
          </div>

          <aside className="border-line mt-8 self-start border bg-white lg:sticky lg:top-6 lg:mt-0">
            <dl className="grid grid-cols-2">
              <div className="border-line border-r p-4">
                <dt className="text-muted text-sm font-medium">Sleeps</dt>
                <dd className="mt-2 text-2xl font-semibold">{place.data.sleeps}</dd>
              </div>
              <div className="p-4">
                <dt className="text-muted text-sm font-medium">Rooms</dt>
                <dd className="mt-2 text-2xl font-semibold">{place.data.rooms.length}</dd>
              </div>
              <div className="border-line col-span-2 border-t p-4">
                <dt className="text-muted text-sm font-medium">Style</dt>
                <dd className="mt-2 text-lg font-semibold">{place.data.displayStyle}</dd>
              </div>
            </dl>

            <div className="border-line border-t">
              {user ? (
                <BookingForm key={place.data.id} placeId={place.data.id} />
              ) : (
                <p className="text-muted p-4 text-sm">
                  <Link className="text-ink font-semibold underline" to="/auth">
                    Sign in
                  </Link>{' '}
                  to request these dates.
                </p>
              )}
            </div>

            {user && (
              <ReviewForm key={place.data.id} placeId={place.data.id} placeTitle={place.data.title ?? 'this place'} />
            )}

            {user && (
              <div className="border-line border-t p-4">
                <FavoriteToggle className="w-full" place={place.data} />
              </div>
            )}
          </aside>
        </section>
      )}
    </AppShell>
  )
}
