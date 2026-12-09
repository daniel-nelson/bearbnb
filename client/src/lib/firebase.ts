import { initializeApp } from 'firebase/app'
import { connectAuthEmulator, getAuth } from 'firebase/auth'

// Development and feature specs run against the Firebase Auth emulator, whose
// "demo-" projects need no real credentials. Production must configure them.
const useDemoConfig = import.meta.env.DEV || import.meta.env.VITE_PSYCHIC_ENV === 'test'

const emulatorHost = import.meta.env.VITE_FIREBASE_AUTH_EMULATOR_HOST

if (emulatorHost && !useDemoConfig) {
  throw new Error('VITE_FIREBASE_AUTH_EMULATOR_HOST may only be set in test or development')
}

function config(name: keyof ImportMetaEnv, demoValue: string) {
  const value = import.meta.env[name]
  if (value) return value
  if (useDemoConfig) return demoValue

  throw new Error(`Missing required Firebase config: ${name}`)
}

const app = initializeApp({
  apiKey: config('VITE_FIREBASE_API_KEY', 'demo-api-key'),
  authDomain: config('VITE_FIREBASE_AUTH_DOMAIN', 'demo-bearbnb.firebaseapp.com'),
  projectId: config('VITE_FIREBASE_PROJECT_ID', 'demo-bearbnb'),
  appId: config('VITE_FIREBASE_APP_ID', 'demo-app-id'),
})

export const auth = getAuth(app)

if (emulatorHost) {
  connectAuthEmulator(auth, `http://${emulatorHost}`, { disableWarnings: true })
}
