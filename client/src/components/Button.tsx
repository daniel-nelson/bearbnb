import type { ComponentProps } from 'react'
import { Link } from 'react-router'

const BASE =
  'inline-flex min-h-11 items-center justify-center gap-2 border px-4 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60'

const VARIANTS = {
  primary: 'border-ink bg-ink hover:bg-ink-hover text-white',
  secondary: 'border-line text-ink-soft hover:border-line-strong hover:text-ink bg-white',
  danger: 'border-danger-line text-danger hover:border-danger bg-white',
}

type Variant = keyof typeof VARIANTS

export function Button({
  variant = 'primary',
  className = '',
  type = 'button',
  ...props
}: ComponentProps<'button'> & { variant?: Variant }) {
  return <button className={`${BASE} ${VARIANTS[variant]} ${className}`} type={type} {...props} />
}

export function ButtonLink({
  variant = 'secondary',
  className = '',
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant }) {
  return <Link className={`${BASE} ${VARIANTS[variant]} ${className}`} {...props} />
}
