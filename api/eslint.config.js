// @ts-check

import eslint from '@eslint/js'
import typescriptEslint from 'typescript-eslint'
import typescriptParser from '@typescript-eslint/parser'
import vitest from '@vitest/eslint-plugin'

// Spec files share a process (isolate: false in spec/*/vite.config.ts), where these calls would change
// modules for every spec file that runs after them. A unit spec that needs one is named *.isolated.spec.ts,
// which runs in a process of its own (spec/unit/vite.config.ts).
const SHARED_PROCESS_MESSAGE =
  'spec files share one process, so this leaks into the spec files that run after it; spy on the export with vi.spyOn instead, or name a unit spec *.isolated.spec.ts so it runs in its own process'

const config = typescriptEslint.config(
  eslint.configs.recommended,
  typescriptEslint.configs.recommendedTypeChecked,

  {
    ignores: ['src/types/**/*.ts'],
  },

  {
    files: ['**/*.ts'],
    languageOptions: {
      parser: typescriptParser,
      parserOptions: { project: './tsconfig.json' },
    },
  },

  {
    rules: {
      // use PsychicApp.log or PsychicApp.logWithLevel instead of console.log, console.warn, etc...
      'no-console': 'error',
    },
  },

  {
    files: ['spec/**/*.ts'],
    ignores: ['spec/unit/**/*.isolated.spec.ts'],
    plugins: { vitest },
    rules: {
      'vitest/no-restricted-vi-methods': [
        'error',
        {
          mock: SHARED_PROCESS_MESSAGE,
          doMock: SHARED_PROCESS_MESSAGE,
          resetModules: SHARED_PROCESS_MESSAGE,
        },
      ],
    },
  },
)
export default config
