import { useState } from 'react'
import { DateTime } from 'luxon'
import type { PlaceOccupiedRange } from '../api/backend/generated'
import { isOccupiedNight, rangeOverlapsOccupiedNights } from '../lib/availability'
import { isoDate, today } from '../lib/dates'
import { Button } from './Button'

// empty strings mean not chosen yet
export type Stay = { startsOn: string; endsOn: string }

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

// the whole weeks, starting on Sunday, that cover the month
function calendarDays(month: DateTime) {
  const first = month.startOf('month')
  const last = month.endOf('month').startOf('day')
  const gridStart = first.minus({ days: first.weekday % 7 })
  const gridEnd = last.plus({ days: 6 - (last.weekday % 7) })
  const length = Math.round(gridEnd.diff(gridStart, 'days').days) + 1

  return Array.from({ length }, (_, index) => gridStart.plus({ days: index }))
}

export function BookingCalendar({
  occupiedRanges,
  stay,
  onChange,
}: {
  occupiedRanges: PlaceOccupiedRange[]
  stay: Stay
  onChange: (stay: Stay) => void
}) {
  const [month, setMonth] = useState(() => DateTime.local().startOf('month'))
  const choosingCheckout = stay.startsOn !== '' && stay.endsOn === ''
  const earliest = today()

  // A date can be a checkout even when its night is taken: the next guest may
  // check in the day this one leaves
  const canCheckOut = (date: string) =>
    choosingCheckout && date > stay.startsOn && !rangeOverlapsOccupiedNights(stay.startsOn, date, occupiedRanges)

  function select(date: string) {
    onChange(canCheckOut(date) ? { ...stay, endsOn: date } : { startsOn: date, endsOn: '' })
  }

  return (
    <div className="border-line border">
      <div className="border-line flex items-center justify-between border-b p-1">
        <Button aria-label="Previous month" onClick={() => setMonth(month.minus({ months: 1 }))} variant="secondary">
          ‹
        </Button>
        <p aria-live="polite" className="text-sm font-semibold">
          {month.toLocaleString({ month: 'long', year: 'numeric' })}
        </p>
        <Button aria-label="Next month" onClick={() => setMonth(month.plus({ months: 1 }))} variant="secondary">
          ›
        </Button>
      </div>

      <div aria-hidden="true" className="border-line bg-surface text-muted grid grid-cols-7 border-b text-center text-xs font-semibold uppercase">
        {WEEKDAYS.map(weekday => (
          <div className="py-2" key={weekday}>
            {weekday}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7">
        {calendarDays(month).map(day => {
          const date = isoDate(day)
          const occupied = isOccupiedNight(date, occupiedRanges)
          const selected =
            date === stay.startsOn || (stay.endsOn !== '' && date > stay.startsOn && date <= stay.endsOn)
          const tone = selected
            ? 'bg-ink text-white'
            : occupied
              ? 'bg-line text-muted line-through'
              : `hover:bg-surface bg-white ${day.month === month.month ? 'text-ink' : 'text-line-strong'}`

          return (
            <button
              aria-label={day.toLocaleString(DateTime.DATE_FULL)}
              aria-pressed={selected}
              className={`border-line aspect-square border-r border-b text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50 ${tone}`}
              data-testid={`availability-day-${date}`}
              disabled={date < earliest || (occupied && !canCheckOut(date))}
              key={date}
              onClick={() => select(date)}
              type="button"
            >
              {day.day}
            </button>
          )
        })}
      </div>

      <p className="text-ink-soft flex items-center justify-between gap-3 p-3 text-sm">
        <span>
          {stay.startsOn ? `${stay.startsOn} to ${stay.endsOn || '...'}` : 'No dates selected'}
        </span>
        <span className="inline-flex items-center gap-2">
          <span aria-hidden="true" className="bg-line h-3 w-3" />
          Booked
        </span>
      </p>
    </div>
  )
}
