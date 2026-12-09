import type { ReactNode } from 'react'

// A boxed message: a loading or empty state, or (tone="error") something that
// went wrong, which screen readers announce.
export function Notice({
  children,
  tone = 'info',
  className = '',
}: {
  children: ReactNode
  tone?: 'info' | 'error'
  className?: string
}) {
  const toneClass =
    tone === 'error' ? 'border-danger-line bg-danger-surface text-danger' : 'border-line text-muted bg-white'

  return (
    <p className={`border px-4 py-4 text-sm ${toneClass} ${className}`} role={tone === 'error' ? 'alert' : 'status'}>
      {children}
    </p>
  )
}
