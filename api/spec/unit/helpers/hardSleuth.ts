import { SleuthPlanInput } from '#src/app/threads/findSleuthPlan.js'

// Takes far longer than any spec's time budget to solve exhaustively, so solving it lasts exactly as
// long as the budget. Most sleuths solve in milliseconds: an easier mix of sizes would break that.
export default function hardSleuth({ timeBudgetMs }: { timeBudgetMs: number }): SleuthPlanInput {
  return {
    familySizes: Array.from({ length: 30 }, (_, i) => 2 + ((i * 7) % 9)),
    places: Array.from({ length: 30 }, (_, i) => ({ id: `place-${i}`, sleeps: 3 + ((i * 11) % 17) })),
    timeBudgetMs,
  }
}
