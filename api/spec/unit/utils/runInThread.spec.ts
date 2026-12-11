import findSleuthPlan from '#src/app/threads/findSleuthPlan.js'
import runInThread, { ThreadPoolFullError } from '#src/utils/runInThread.js'
import hardSleuth from '#spec/unit/helpers/hardSleuth.js'
import { availableParallelism } from 'node:os'

describe('runInThread', () => {
  const run = (input: Parameters<typeof findSleuthPlan>[0], timeoutMs = 10_000) =>
    runInThread<typeof findSleuthPlan>('findSleuthPlan', input, { timeoutMs })

  it('returns what the function in the thread file returns', async () => {
    const plan = await run({ familySizes: [2], places: [{ id: 'den', sleeps: 2 }], timeBudgetMs: 1000 })

    expect(plan).toEqual({ exhaustive: true, stays: [{ placeId: 'den', familySizes: [2] }] })
  })

  it('leaves the main thread free while the work runs', async () => {
    const finished: string[] = []
    const work = run(hardSleuth({ timeBudgetMs: 500 })).then(() => finished.push('thread'))
    setTimeout(() => finished.push('main thread'), 50)

    await work

    expect(finished).toEqual(['main thread', 'thread'])
  })

  context('when more work arrives than the pool will queue', () => {
    it('refuses the excess, and finishes the rest', async () => {
      const runs = Array.from({ length: availableParallelism() * 4 }, () =>
        run(hardSleuth({ timeBudgetMs: 50 })),
      )

      const outcomes = await Promise.allSettled(runs)

      const refusals = outcomes.filter(outcome => outcome.status === 'rejected')
      expect(refusals.length).toBeGreaterThan(0)
      expect(refusals.length).toBeLessThan(runs.length)
      refusals.forEach(refusal => expect(refusal.reason).toBeInstanceOf(ThreadPoolFullError))
    })
  })

  context('when the work outlasts its timeout', () => {
    it('stops it, and the pool still runs what comes next', async () => {
      await expect(run(hardSleuth({ timeBudgetMs: 60_000 }), 100)).rejects.toThrow('aborted')

      const plan = await run({ familySizes: [2], places: [{ id: 'den', sleeps: 2 }], timeBudgetMs: 1000 })
      expect(plan.stays).toHaveLength(1)
    })
  })
})
