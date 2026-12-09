import { DreamCLI } from '@rvoh/dream/system'
import { PsychicApp } from '@rvoh/psychic'
import { PsychicBin } from '@rvoh/psychic/system'
import AppEnv from '../AppEnv.js'

export default function syncEnums(psy: PsychicApp) {
  psy.on('cli:sync', async () => {
    if (AppEnv.isDevelopmentOrTest) {
      await DreamCLI.logger.logProgress(
        '[syncEnums] syncing enums to ../client/src/api/enums.ts...',
        async () => {
          await PsychicBin.syncClientEnums('../client/src/api/enums.ts', 'default')
        },
      )
    }
  })
}
