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
      <span className="sr-only">Signed in as {displayNameFor(user)}</span>
      <span
        aria-hidden="true"
        className="border-line grid h-11 w-11 place-items-center rounded-full border bg-white text-sm font-semibold"
        data-testid="header-avatar"
      >
        {initialsFor(user)}
      </span>
      <Button onClick={() => void signOut(auth)} variant="secondary">
        Sign out
      </Button>
    </div>
  )
}
