import Booking from '#models/Booking.js'
import Place from '#models/Place.js'
import type findSleuthPlan from '#src/app/threads/findSleuthPlan.js'
import runInThread from '#src/utils/runInThread.js'
import { CalendarDate, ops } from '@rvoh/dream'

const TIME_BUDGET_MS = 1000

// The planner stops itself when its budget runs out, and the pool's queue is short enough that a plan
// starts within about two budgets. Reaching this timeout means the planner is broken.
const TIMEOUT_MS = 10_000

export default class SleuthPlanner {
  // Finds Places to house a sleuth of bear families for these nights. The queries stay on the main
  // thread, where waiting for the database blocks nobody, and only the search runs in a worker thread.
  public static async call({
    startsOn,
    endsOn,
    familySizes,
  }: {
    startsOn: CalendarDate
    endsOn: CalendarDate
    familySizes: number[]
  }) {
    const places = await this.availablePlaces({ startsOn, endsOn, minSleeps: Math.min(...familySizes) })

    return await runInThread<typeof findSleuthPlan>(
      'findSleuthPlan',
      { familySizes, places, timeBudgetMs: TIME_BUDGET_MS },
      { timeoutMs: TIMEOUT_MS },
    )
  }

  private static async availablePlaces({
    startsOn,
    endsOn,
    minSleeps,
  }: {
    startsOn: CalendarDate
    endsOn: CalendarDate
    minSleeps: number
  }) {
    // A Booking may start on the day another checks out
    const overlappingBookings = Booking.where({
      startsOn: ops.lessThan(endsOn),
      endsOn: ops.greaterThan(startsOn),
    })

    const rows = await Place.where({ sleeps: ops.greaterThanOrEqualTo(minSleeps) })
      .whereNot({ id: overlappingBookings.nestedSelect('placeId') })
      .order('id')
      .pluck('id', 'sleeps')

    return rows.map(([id, sleeps]) => ({ id, sleeps }))
  }
}
