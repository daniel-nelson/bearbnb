import { useId, type ReactNode } from 'react'

// showModal (rather than the `open` attribute) is what makes a <dialog> modal:
// focus is trapped, the page behind is inert, and Escape closes it
function showAsModal(dialog: HTMLDialogElement | null) {
  if (dialog && !dialog.open) dialog.showModal()
}

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const titleId = useId()

  return (
    <dialog
      aria-labelledby={titleId}
      className="border-line text-ink m-auto w-[calc(100%-2rem)] max-w-md border bg-white p-6 shadow-xl backdrop:bg-black/45"
      onClose={onClose}
      ref={showAsModal}
    >
      <h2 className="text-2xl font-semibold break-words" id={titleId}>
        {title}
      </h2>
      {children}
    </dialog>
  )
}
