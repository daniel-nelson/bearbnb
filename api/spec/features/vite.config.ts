import '../../src/conf/loadEnv.js'

import babel, { defineRolldownBabelPreset } from '@rolldown/plugin-babel'
import { defineConfig, type ViteUserConfig } from 'vitest/config'

const decorators = defineRolldownBabelPreset({
  preset: () => ({
    plugins: [['@babel/plugin-proposal-decorators', { version: '2023-11' }]],
  }),
  rolldown: { filter: { code: '@' } },
})

const babelOptions = { presets: [decorators] } as Parameters<typeof babel>[0]
const babelPlugin = (await babel(babelOptions)) as unknown as NonNullable<ViteUserConfig['plugins']>[number]

export default defineConfig({
  plugins: [babelPlugin],
  test: {
    dir: './spec/features',
    globals: true,
    setupFiles: ['luxon-jest-matchers', './spec/features/setup/hooks.js'],
    fileParallelism: false,
    maxConcurrency: 1,
    maxWorkers: 1,
    // Spec files share one process: the app, its servers and the browser start once a run
    // (spec/features/setup/hooks.ts), and each file gets a page in a fresh browser context
    // (spec/features/setup/getPage.ts). A spec file must put back anything it changes outside its tests.
    // To give every spec file its own process again, delete this line.
    isolate: false,
    // Spec files run in a new order each time. To repeat a run's order, pass
    // --sequence.seed=<the seed it printed>.
    sequence: { shuffle: { files: true } },
    watch: false,
    mockReset: true,
    clearMocks: true,
    restoreMocks: true,
    printConsoleTrace: true,
    retry: 2,
    hookTimeout: 20000,
    testTimeout: process.env.HEADLESS === '0' ? 40000 : 20000,

    globalSetup: './spec/features/setup/globalSetup.js',
  },
})
