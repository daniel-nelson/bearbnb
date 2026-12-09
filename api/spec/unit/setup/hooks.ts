import '#conf/loadEnv.js'

import initializePsychicApp from '#conf/system/initializePsychicApp.js'
import { Dream, DreamApp } from '@rvoh/dream'
import { cleanTestDb, provideDreamViteMatchers } from '@rvoh/dream-spec-helpers'

provideDreamViteMatchers(Dream)

// define global context variable, setting it equal to describe
// eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-explicit-any
;(global as any).context = describe

beforeAll(async () => {
  await initializePsychicApp()
})

beforeEach(async () => {
  await cleanTestDb(DreamApp)
})

// After every spec example, undo vi.stubGlobal, vi.stubEnv and fake timers, which no config option fully
// undoes: unstubGlobals and unstubEnvs clear stubs only before the next example, so with isolate: false
// the next spec file's imports and beforeAll would still see the last example's, and nothing turns fake
// timers off. Stub, and turn on fake timers, in beforeEach or the example itself, not in beforeAll.
afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  vi.useRealTimers()
})
