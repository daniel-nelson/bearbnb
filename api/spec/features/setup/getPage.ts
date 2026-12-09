import { newPageInSharedBrowser } from '@rvoh/psychic-spec-helpers'
import { debuglog } from 'node:util'
import { LaunchOptions, Page } from 'puppeteer'

// Enable debug logging with NODE_DEBUG=fspec
const debugFspec = debuglog('fspec').enabled

// A page in a new browser context of the browser this process shares, so each spec file starts with none
// of another file's cookies, storage, viewport or listeners. The launch options apply only when the
// browser is launched, by the first spec file in the process.
export default async function getPage(opts?: LaunchOptions): Promise<Page> {
  const page = await newPageInSharedBrowser({
    headless: process.env.HEADLESS !== '0',
    timeout: debugFspec ? 40000 : 20000,
    dumpio: debugFspec,
    devtools: debugFspec,
    ...opts,
  })

  // set the browser dimensions prior to running specs
  await page.setViewport({ width: 1200, height: 800 })

  return page
}
