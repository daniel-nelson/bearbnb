import AppEnv from '#conf/AppEnv.js'

let counter = 0

// The emulator keeps accounts for the whole run, so every spec needs its own address
export function uniqueEmail() {
  return `bear-${Date.now()}-${++counter}@example.com`
}

// A Firebase account with no BearBnB User behind it yet
export async function createEmulatorAccount(email: string, password: string) {
  const emulatorHost = AppEnv.string('FIREBASE_AUTH_EMULATOR_HOST', { optional: true })!
  const response = await fetch(
    `http://${emulatorHost}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo-api-key`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, returnSecureToken: true }),
    },
  )
  if (!response.ok) throw new Error(`Firebase emulator sign-up failed: ${await response.text()}`)
}
