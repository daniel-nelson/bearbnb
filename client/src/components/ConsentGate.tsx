import { useMutation, useQueryClient } from '@tanstack/react-query'
import { postV1SignUp } from '../api/backend/generated'
import { closeConsentGate, useConsentGate } from '../lib/consentGate'
import { Button } from './Button'
import { Modal } from './Modal'
import { Notice } from './Notice'

export function ConsentGate() {
  const open = useConsentGate(gate => gate.open)
  return open ? <AcceptTerms /> : null
}

// Accepting records consent through the sign-up endpoint, after which the guest
// can retry whatever was refused
function AcceptTerms() {
  const queryClient = useQueryClient()
  const accept = useMutation({
    mutationFn: () => postV1SignUp({ throwOnError: true }),
    onSuccess: async () => {
      closeConsentGate()
      await queryClient.invalidateQueries()
    },
  })

  return (
    <Modal onClose={closeConsentGate} title="Accept the terms to continue">
      <p className="text-muted mt-4 leading-7">
        Booking, saving, and reviewing places require agreeing to the BearBnB terms of service. You can browse
        without an account at any time.
      </p>

      {accept.isError && (
        <Notice className="mt-4" tone="error">
          We could not record your acceptance. Please try again.
        </Notice>
      )}

      <div className="mt-6 flex justify-end gap-3">
        <Button onClick={closeConsentGate} variant="secondary">
          Not now
        </Button>
        <Button disabled={accept.isPending} onClick={() => accept.mutate()}>
          {accept.isPending ? 'Saving...' : 'Accept terms'}
        </Button>
      </div>
    </Modal>
  )
}
