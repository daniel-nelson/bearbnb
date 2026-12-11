import { create } from 'zustand'

// Open when the API refused a request because the signed-in User has not
// accepted the current terms of service
export const useConsentGate = create<{ open: boolean }>(() => ({ open: false }))

export const openConsentGate = () => useConsentGate.setState({ open: true })
export const closeConsentGate = () => useConsentGate.setState({ open: false })
