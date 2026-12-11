// Runs in a worker thread (see #src/utils/runInThread.js), which loads this file on its own, without
// the app. So it imports nothing from the app, takes and returns plain data, and uses only TypeScript
// that Node can strip (no enums, decorators or parameter properties).

export interface SleuthPlanInput {
  familySizes: number[]
  places: { id: string; sleeps: number }[]
  timeBudgetMs: number
}

export interface SleuthPlan {
  // Whether every arrangement was ruled in or out. If so, no plan is better than this one (and when
  // there are no stays, no plan exists). If not, time ran out, and this is the best plan found so far.
  exhaustive: boolean
  stays: { placeId: string; familySizes: number[] }[]
}

const NODES_BETWEEN_CLOCK_CHECKS = 1024

// Houses a sleuth (a group of bears) in as few Places as possible, then with as little spare room as
// possible, without splitting up a family. This is bin packing: the number of arrangements explodes
// with the number of families, so it keeps a best-so-far, skips branches that cannot beat it, and
// stops when the time budget runs out.
export default function findSleuthPlan({ familySizes, places, timeBudgetMs }: SleuthPlanInput): SleuthPlan {
  const deadline = performance.now() + timeBudgetMs
  const families = [...familySizes].sort((a, b) => b - a)
  const totalBears = families.reduce((total, size) => total + size, 0)
  const candidates = interchangeablePlacesRemoved(places, families.length)
    .sort((a, b) => b.sleeps - a.sleeps)
    .map(place => ({ ...place, room: place.sleeps, families: [] as number[] }))

  let best: { placeCount: number; capacity: number; stays: SleuthPlan['stays'] } | undefined
  let nodes = 0
  let outOfTime = false

  function placeFamily(index: number, placeCount: number, capacity: number) {
    if (++nodes % NODES_BETWEEN_CLOCK_CHECKS === 0 && performance.now() > deadline) outOfTime = true
    if (outOfTime || !canBeatBest(placeCount, capacity)) return

    const family = families[index]
    if (family === undefined) {
      best = {
        placeCount,
        capacity,
        stays: candidates
          .filter(candidate => candidate.families.length > 0)
          .map(candidate => ({ placeId: candidate.id, familySizes: [...candidate.families] })),
      }
      return
    }

    // Two Places with the same room left lead to equivalent plans, so try only the first
    const tried = new Set<string>()

    for (const candidate of candidates) {
      if (candidate.room < family) continue

      const unused = candidate.families.length === 0
      const equivalence = `${unused}:${candidate.room}`
      if (tried.has(equivalence)) continue
      tried.add(equivalence)

      candidate.room -= family
      candidate.families.push(family)
      placeFamily(index + 1, placeCount + (unused ? 1 : 0), capacity + (unused ? candidate.sleeps : 0))
      candidate.families.pop()
      candidate.room += family
    }
  }

  function canBeatBest(placeCount: number, capacity: number) {
    if (!best) return true

    // Everyone needs a bed, so count the biggest unused Places it would take to get there
    let fewestPlaces = placeCount
    let mostCapacity = capacity
    for (const candidate of candidates) {
      if (mostCapacity >= totalBears) break
      if (candidate.families.length > 0) continue
      mostCapacity += candidate.sleeps
      fewestPlaces++
    }

    if (fewestPlaces !== best.placeCount) return fewestPlaces < best.placeCount
    return Math.max(capacity, totalBears) < best.capacity
  }

  // The search prunes nothing until it finds a plan, so when every Place a plan could use together has
  // too few beds, it would try every arrangement, or run out of time, before concluding what this shows
  const totalBeds = candidates.reduce((total, candidate) => total + candidate.sleeps, 0)
  if (totalBeds < totalBears) return { exhaustive: true, stays: [] }

  placeFamily(0, 0, 0)
  return { exhaustive: !outOfTime, stays: best?.stays ?? [] }
}

// A plan never uses more Places than there are families, so more than that many of one size are redundant
function interchangeablePlacesRemoved(places: SleuthPlanInput['places'], familyCount: number) {
  const countBySleeps = new Map<number, number>()

  return places.filter(({ sleeps }) => {
    const count = (countBySleeps.get(sleeps) ?? 0) + 1
    countBySleeps.set(sleeps, count)
    return count <= familyCount
  })
}
