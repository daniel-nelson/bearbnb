import '#conf/loadEnv.js'

import * as fs from 'node:fs'
import initializePsychicApp from '#conf/system/initializePsychicApp.js'
import { Dream, DreamApp } from '@rvoh/dream'
import { cleanTestDb, provideDreamViteMatchers } from '@rvoh/dream-spec-helpers'
import { PsychicServer } from '@rvoh/psychic'
import { providePuppeteerViteMatchers, resetBrowserState } from '@rvoh/psychic-spec-helpers'
import { Cable } from '@rvoh/psychic-websockets'
import AppEnv from '#conf/AppEnv.js'
import getPage from '#spec/features/setup/getPage.js'
import { Page } from 'puppeteer'

provideDreamViteMatchers(Dream)
providePuppeteerViteMatchers()

// eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-explicit-any
;(global as any).context = describe

// Feature spec files share one process (isolate: false in spec/features/vite.config.ts), and Vitest runs
// this file again before each of them, so the app and its servers start once per process: the first file
// starts them and every later file awaits the same promise, kept on globalThis because this file's own
// variables start over for each spec file. The servers are never stopped between files: stopping closes
// the database connections later files still use, and every start adds SIGINT/SIGTERM listeners to the
// process. They end with the process.
const APP_AND_SERVERS = Symbol.for('spec:featureAppAndServers')
const processState = globalThis as typeof globalThis & { [APP_AND_SERVERS]?: Promise<void> }

async function startAppAndServers() {
  /*
   * initialize psychic
   *
   * provide your application code to psychic for initialization,
   * prior to launching your server.
   */
  await initializePsychicApp()

  /*
   * start api server
   *
   * start your api server, so that your frontend client can drive through
   * it at http://localhost:7778
   */
  await new PsychicServer().start(parseInt(process.env.DEV_SERVER_PORT || '7778'))

  /*
   * start websocket server
   *
   * the websocket server starts here, in the spec worker beside the api
   * server, and never as a separate process (such as a server launched from
   * globalSetup.ts), for two reasons:
   *   - Dream gives each spec worker its own test database, so a separate
   *     process can read a different one and miss the rows a spec creates
   *   - in test, websockets use the in-process adapter (see
   *     conf/initializers/websockets.ts), so a separate process never
   *     receives a Ws.emit made in the spec worker
   *
   * it listens on WS_PORT, else on 8889, the port src/ws.ts uses under test
   * (ws:dev uses 8888). A WS_PORT exported in your shell reaches both, so
   * while a ws:dev started from that shell runs, this server cannot start.
   */
  await new Cable().start(AppEnv.integer('WS_PORT', { optional: true }) || 8889)
}

// this file's page: a page in a fresh browser context of the browser the process shares
let filePage: Page | undefined

beforeAll(async () => {
  await (processState[APP_AND_SERVERS] ??= startAppAndServers())

  /*
   * Open this file's page
   *
   * A page in a fresh browser context of the browser this process shares
   * (getPage.ts), so what an earlier spec file left in the browser cannot
   * reach it. Use HEADLESS=0 to watch it.
   */
  filePage = await getPage()
  ;(globalThis as { page?: Page }).page = filePage
})

beforeEach(async () => {
  await cleanTestDb(DreamApp)
})

// CI uploads this directory as an artifact when a feature-spec job fails (see
// .github/workflows/ci.yml).
const SCREENSHOT_DIR = '/tmp/screenshots'

afterEach(async ctx => {
  // Capture the page before resetBrowserState wipes it, so a red spec on CI
  // comes with a picture of what the browser was showing.
  if (ctx.task.result?.state === 'fail') {
    const name = `${ctx.task.file.name}-${ctx.task.name}`.replace(/[^a-zA-Z0-9]+/g, '-')
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true })
    await page.screenshot({ path: `${SCREENSHOT_DIR}/${name}.png`, fullPage: true })
  }

  // Reset the shared browser between specs: on Firefox (newPageInSharedBrowser's default)
  // it waits up to 2 seconds for in-flight requests to get their responses,
  // and it clears localStorage/sessionStorage and cookies, then navigates to
  // about:blank. That navigation aborts a request only in the browser; its
  // handler keeps running on the server, and work a handler does after
  // responding is never waited for, so end each spec by asserting the visible
  // outcome of its last action. Details: resetBrowserState's TSDoc in
  // @rvoh/psychic-spec-helpers.
  await resetBrowserState()
})

afterAll(async () => {
  // close this file's browser context; the browser stays open for the next spec file
  await filePage?.browserContext().close()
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
