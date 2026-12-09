import { useId, type ComponentProps } from 'react'

const CONTROL =
  'border-line text-ink placeholder:text-line-strong focus:border-ink mt-2 w-full border bg-white px-3 text-base transition disabled:opacity-60'

export function TextField({ label, id, ...props }: ComponentProps<'input'> & { label: string }) {
  const generatedId = useId()
  const inputId = id ?? generatedId

  return (
    <div>
      <label className="text-ink-soft text-sm font-medium" htmlFor={inputId}>
        {label}
      </label>
      <input className={`${CONTROL} h-11`} id={inputId} {...props} />
    </div>
  )
}

export function TextAreaField({ label, id, ...props }: ComponentProps<'textarea'> & { label: string }) {
  const generatedId = useId()
  const inputId = id ?? generatedId

  return (
    <div>
      <label className="text-ink-soft text-sm font-medium" htmlFor={inputId}>
        {label}
      </label>
      <textarea className={`${CONTROL} min-h-24 resize-y py-2`} id={inputId} {...props} />
    </div>
  )
}

export function CheckboxField({ label, id, ...props }: ComponentProps<'input'> & { label: string }) {
  const generatedId = useId()
  const inputId = id ?? generatedId

  return (
    <div className="text-ink-soft flex items-start gap-3 text-sm">
      <input className="accent-ink mt-0.5 h-4 w-4" id={inputId} type="checkbox" {...props} />
      <label htmlFor={inputId}>{label}</label>
    </div>
  )
}

export function SelectField({ label, id, ...props }: ComponentProps<'select'> & { label: string }) {
  const generatedId = useId()
  const inputId = id ?? generatedId

  return (
    <div>
      <label className="text-ink-soft text-sm font-medium" htmlFor={inputId}>
        {label}
      </label>
      <select className={`${CONTROL} h-11`} id={inputId} {...props} />
    </div>
  )
}
