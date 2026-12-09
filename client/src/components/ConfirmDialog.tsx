import type { ReactNode } from 'react'
import { Button } from './Button'
import { Modal } from './Modal'
import { Notice } from './Notice'

// Used instead of window.confirm: it can show progress and failure, and matches the app
export function ConfirmDialog({
  title,
  children,
  confirmLabel,
  pending,
  failed,
  onConfirm,
  onCancel,
}: {
  title: string
  children: ReactNode
  confirmLabel: string
  pending: boolean
  failed: boolean
  onConfirm: () => void
  onCancel: () => void
}) {
  return (
    <Modal onClose={onCancel} title={title}>
      <p className="text-muted mt-4 leading-7">{children}</p>
      {failed && (
        <Notice className="mt-4" tone="error">
          That did not work. Please try again.
        </Notice>
      )}
      <div className="mt-6 flex justify-end gap-3">
        <Button onClick={onCancel} variant="secondary">
          Cancel
        </Button>
        <Button disabled={pending} onClick={onConfirm} variant="danger">
          {pending ? 'Deleting...' : confirmLabel}
        </Button>
      </div>
    </Modal>
  )
}
