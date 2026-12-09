import { CalendarDate } from '@rvoh/dream'

// A date in next month, so one "Next month" click reaches it on any day of the year
export function nextMonth(day: number) {
  return CalendarDate.today()
    .plus({ months: 1 })
    .startOf('month')
    .plus({ days: day - 1 })
}

export function calendarDay(date: CalendarDate) {
  return `[data-testid="availability-day-${date.toISO()}"]`
}

// Starts from the detail page of a Place, signed in
export default async function bookStay(startsOn: CalendarDate, endsOn: CalendarDate) {
  await expect(page).toClickSelector('[aria-label="Next month"]')
  await expect(page).toClickSelector(calendarDay(startsOn))
  await expect(page).toClickSelector(calendarDay(endsOn))
  await clickButton('Book place')
  await expect(page).toMatchTextContent(`Booked ${startsOn.toISO()} through ${endsOn.toISO()}.`)
}
