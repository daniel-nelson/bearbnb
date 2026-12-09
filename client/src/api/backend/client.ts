import { signOut } from 'firebase/auth'
import { openConsentGate } from '../../lib/consentGate'
import { auth } from '../../lib/firebase'
import { router } from '../../router'
import { ApiError } from './ApiError'
import { client } from './generated/client.gen'

function baseUrl() {
  // VITE_API_HOST points the client at any Psychic API. Otherwise, the feature
  // specs (VITE_PSYCHIC_ENV=test) talk to the API server the spec hooks start on
  // port 7778, and development to `pnpm web:dev` on port 7777.
  if (import.meta.env.VITE_API_HOST) return import.meta.env.VITE_API_HOST

  return import.meta.env.VITE_PSYCHIC_ENV === 'test' ? 'http://localhost:7778' : 'http://localhost:7777'
}

// Called for every request to an endpoint the OpenAPI spec marks as secured.
// Waiting for authStateReady means no request can race Firebase restoring the
// session, and getIdToken refreshes the token whenever it is about to expire.
async function idToken() {
  await auth.authStateReady()
  return await auth.currentUser?.getIdToken()
}

// The body of the 403 the API raises until the current terms are accepted. Keep in
// sync with TERMS_OF_SERVICE_REQUIRED_ERROR in api/src/conf/termsOfService.ts.
const TERMS_OF_SERVICE_REQUIRED_ERROR = 'terms_of_service_required'

client.setConfig({
  auth: idToken,
  baseUrl: baseUrl(),
  credentials: 'omit',
})

client.interceptors.error.use(async (body, response) => {
  // A 401 while signed in means the server no longer accepts this session. The
  // auth page is exempt: it reports its own failures.
  if (response?.status === 401 && auth.currentUser && router.state.location.pathname !== '/auth') {
    await signOut(auth)
    await router.navigate('/auth', { replace: true })
  }

  if (response?.status === 403 && body === TERMS_OF_SERVICE_REQUIRED_ERROR) openConsentGate()

  return new ApiError(response?.status, body)
})
