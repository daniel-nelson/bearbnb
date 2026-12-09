import { onAuthStateChanged, type User } from 'firebase/auth'
import { create } from 'zustand'
import { closeConsentGate } from './consentGate'
import { auth } from './firebase'
import { queryClient } from './queryClient'

type Session = {
  user: User | null
  // false until Firebase has said whether anyone is signed in
  ready: boolean
}

export const useSession = create<Session>(() => ({ user: null, ready: false }))

onAuthStateChanged(auth, user => {
  const previous = useSession.getState()
  useSession.setState({ user, ready: true })

  // API responses depend on who asked (e.g. which places are favorited), so
  // everything cached is stale once that changes
  if (previous.ready && previous.user?.uid !== user?.uid) {
    closeConsentGate()
    void queryClient.resetQueries()
  }
})

export function displayNameFor(user: User) {
  return user.displayName?.trim() || user.email || 'Guest'
}

export function initialsFor(user: User) {
  const initials = displayNameFor(user)
    .split(/\s+/)
    .slice(0, 2)
    .map(part => part[0])
    .join('')
    .toUpperCase()

  return initials || 'G'
}
