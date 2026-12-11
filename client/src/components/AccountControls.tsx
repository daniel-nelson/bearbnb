import { signOut } from 'firebase/auth'
import { auth } from '../lib/firebase'
import { displayNameFor, initialsFor, useSession } from '../lib/session'
import { Button, ButtonLink } from './Button'

export function AccountControls() {
  const { user, ready } = useSession()

  if (!ready) return null
  if (!user) return <ButtonLink to="/auth">Sign in</ButtonLink>

  return (
    <div className="flex items-center gap-2">
      <ButtonLink to="/host/places">Hosting</ButtonLink>
      <span className="sr-only">Signed in as {displayNameFor(user)}</span>
      <span
        aria-hidden="true"
        className="border-line hidden h-11 w-11 place-items-center rounded-full border bg-white text-sm font-semibold min-[420px]:grid"
        data-testid="header-avatar"
      >
        {initialsFor(user)}
      </span>
      <Button aria-label="Sign out" className="w-11" onClick={() => void signOut(auth)} variant="secondary">
        <svg
          aria-hidden="true"
          className="h-4 w-4 shrink-0"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          viewBox="0 0 24 24"
        >
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <path d="m16 17 5-5-5-5" />
          <path d="M21 12H9" />
        </svg>
      </Button>
    </div>
  )
}
