import findSleuthPlan, { SleuthPlanInput } from '#src/app/threads/findSleuthPlan.js'
import hardSleuth from '#spec/unit/helpers/hardSleuth.js'

describe('findSleuthPlan', () => {
  let input: SleuthPlanInput

  beforeEach(() => {
    input = { familySizes: [4, 3], places: [], timeBudgetMs: 1000 }
  })

  it('puts the whole sleuth in one Place when one is big enough', () => {
    input.places = [
      { id: 'four', sleeps: 4 },
      { id: 'three', sleeps: 3 },
      { id: 'seven', sleeps: 7 },
    ]

    expect(findSleuthPlan(input)).toEqual({
      exhaustive: true,
      stays: [{ placeId: 'seven', familySizes: [4, 3] }],
    })
  })

  it('wastes as little room as possible among plans that use equally few Places', () => {
    input.places = [
      { id: 'twelve', sleeps: 12 },
      { id: 'eight', sleeps: 8 },
      { id: 'nine', sleeps: 9 },
    ]

    expect(findSleuthPlan(input).stays).toEqual([{ placeId: 'eight', familySizes: [4, 3] }])
  })

  it('finds an arrangement that filling the biggest Place first would miss', () => {
    input.familySizes = [5, 4, 3, 3]
    input.places = [
      { id: 'eight', sleeps: 8 },
      { id: 'seven', sleeps: 7 },
    ]

    expect(findSleuthPlan(input)).toEqual({
      exhaustive: true,
      stays: [
        { placeId: 'eight', familySizes: [5, 3] },
        { placeId: 'seven', familySizes: [4, 3] },
      ],
    })
  })

  context('when there is room for everyone only by splitting up a family', () => {
    it('finds no plan, and says none exists', () => {
      input.places = [
        { id: 'five', sleeps: 5 },
        { id: 'two', sleeps: 2 },
      ]

      expect(findSleuthPlan(input)).toEqual({ exhaustive: true, stays: [] })
    })
  })

  context('when the time budget runs out', () => {
    it('returns the best plan so far, marked as not exhaustive', () => {
      const { exhaustive, stays } = findSleuthPlan(hardSleuth({ timeBudgetMs: 50 }))

      expect(exhaustive).toBe(false)
      expect(stays.flatMap(stay => stay.familySizes)).toHaveLength(30)
    })
  })

  context('when the Places together have fewer beds than the sleuth has bears', () => {
    it('finds no plan, and says none exists without spending the time budget', () => {
      const sleuth = hardSleuth({ timeBudgetMs: 1000 })
      input = { ...sleuth, places: sleuth.places.slice(0, 15) }

      expect(findSleuthPlan(input)).toEqual({ exhaustive: true, stays: [] })
    })
  })
})
