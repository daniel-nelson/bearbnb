import { useState, type FormEvent } from 'react'
import { useMutation } from '@tanstack/react-query'
import { FirebaseError } from 'firebase/app'
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile } from 'firebase/auth'
import { Navigate, useNavigate } from 'react-router'
import { getV1Me, postV1SignUp } from '../api/backend/generated'
import { AppShell } from '../components/AppShell'
import { Button, ButtonLink } from '../components/Button'
import { CheckboxField, TextField } from '../components/Field'
import { Notice } from '../components/Notice'
import { SiteHeader } from '../components/SiteHeader'
import { auth } from '../lib/firebase'
import { useSession } from '../lib/session'

type Mode = 'signup' | 'signin'

const COPY: Record<Mode, { tab: string; heading: string; submit: string }> = {
  signup: { tab: 'New guest', heading: 'Create account', submit: 'Create account' },
  signin: { tab: 'Returning', heading: 'Welcome back', submit: 'Sign in' },
}

class TermsNotAccepted extends Error {}

async function signUp(form: FormData) {
  if (form.get('accept-terms') !== 'on') throw new TermsNotAccepted()

  const name = String(form.get('name')).trim()
  const credential = await createUserWithEmailAndPassword(
    auth,
    String(form.get('email')),
    String(form.get('password')),
  )
  if (name) await updateProfile(credential.user, { displayName: name })

  // provisions the BearBnB User and records their consent
  await postV1SignUp({ throwOnError: true })
}

async function signIn(form: FormData) {
  await signInWithEmailAndPassword(auth, String(form.get('email')), String(form.get('password')))
  await getV1Me({ throwOnError: true })
}

export default function Auth() {
  const [mode, setMode] = useState<Mode>('signup')
  const navigate = useNavigate()
  const user = useSession(session => session.user)
  const authentication = useMutation({
    mutationFn: ({ mode, form }: { mode: Mode; form: FormData }) =>
      mode === 'signup' ? signUp(form) : signIn(form),
    onSuccess: () => navigate('/'),
  })

  // Someone already signed in has nothing to do here. Only while nothing has been
  // submitted: submitting signs in to Firebase before the API calls finish.
  if (user && authentication.isIdle) return <Navigate replace to="/" />

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    authentication.mutate({ mode, form: new FormData(event.currentTarget) })
  }

  return (
    <AppShell>
      <SiteHeader right={<ButtonLink to="/">Browse places</ButtonLink>} />

      <section className="grid flex-1 items-center gap-8 py-8 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-10 lg:py-14">
        <div className="max-w-2xl">
          <p className="text-muted mb-5 text-sm font-medium tracking-[0.14em] uppercase">Guest access</p>
          <h1 className="text-4xl leading-[1.04] font-semibold sm:text-6xl">Sign in when you are ready.</h1>
          <p className="text-muted mt-6 max-w-xl text-lg leading-8">
            Browse places without an account. Create one when you want to book, review, or come back to the same
            session.
          </p>
        </div>

        <section
          aria-label="Guest authentication"
          className="border-line order-first w-full border bg-white p-5 shadow-xl sm:p-6 lg:order-none"
        >
          <div className="mb-5 grid grid-cols-2 gap-2">
            {(['signup', 'signin'] as const).map(option => (
              <Button
                aria-pressed={mode === option}
                key={option}
                onClick={() => {
                  authentication.reset()
                  setMode(option)
                }}
                variant={mode === option ? 'primary' : 'secondary'}
              >
                {COPY[option].tab}
              </Button>
            ))}
          </div>

          <h2 className="mb-5 text-2xl font-semibold">{COPY[mode].heading}</h2>

          {/* keyed so switching modes starts from an empty form */}
          <form className="space-y-4" key={mode} onSubmit={submit}>
            {mode === 'signup' && (
              <TextField autoComplete="name" id="name" label="Name" name="name" required />
            )}
            <TextField autoComplete="email" id="email" label="Email" name="email" required type="email" />
            <TextField
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              id="password"
              label="Password"
              minLength={8}
              name="password"
              required
              type="password"
            />
            {mode === 'signup' && (
              <CheckboxField
                id="accept-terms"
                label="I agree to the BearBnB terms of service and acknowledge the privacy policy."
                name="accept-terms"
              />
            )}
            <Button className="w-full" data-testid="auth-submit" disabled={authentication.isPending} type="submit">
              {authentication.isPending ? 'Working...' : COPY[mode].submit}
            </Button>
          </form>

          {authentication.isError && (
            <Notice className="mt-4" tone="error">
              {errorMessage(authentication.error)}
            </Notice>
          )}
        </section>
      </section>
    </AppShell>
  )
}

function errorMessage(error: Error) {
  if (error instanceof TermsNotAccepted) return 'Please accept the terms of service to create an account.'

  const code = error instanceof FirebaseError ? error.code : undefined
  switch (code) {
    case 'auth/email-already-in-use':
      return 'That email already has an account. Try signing in instead.'
    case 'auth/invalid-email':
      return 'Enter a valid email address.'
    case 'auth/weak-password':
      return 'Choose a password with at least 8 characters.'
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'That email and password did not match.'
    default:
      return 'We could not complete that request. Please try again.'
  }
}
