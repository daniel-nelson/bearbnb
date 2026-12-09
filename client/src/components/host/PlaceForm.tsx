import type { FormEvent } from 'react'
import { PlaceStylesEnumValues, type PlaceStylesEnum } from '../../api/enums'
import { PLACE_STYLE_LABELS } from '../../lib/labels'
import { localizedTextsFrom, type LocalizedText } from '../../lib/localizedTexts'
import { Button } from '../Button'
import { SelectField, TextField } from '../Field'
import { Notice } from '../Notice'
import { LocalizedTextFields } from './LocalizedTextFields'

export type PlaceValues = {
  name: string
  style: PlaceStylesEnum
  sleeps: number
  localizedTexts: LocalizedText[]
}

export function PlaceForm({
  defaultValues,
  submitLabel,
  pending,
  failed,
  onSubmit,
}: {
  defaultValues?: PlaceValues
  submitLabel: string
  pending: boolean
  failed: boolean
  onSubmit: (values: PlaceValues) => void
}) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    onSubmit({
      name: String(form.get('name')),
      style: String(form.get('style')) as PlaceStylesEnum,
      sleeps: Number(form.get('sleeps')),
      localizedTexts: localizedTextsFrom(form),
    })
  }

  // inputs are uncontrolled, so a failed save leaves what was typed in place
  return (
    <form className="border-line max-w-2xl space-y-5 border bg-white p-6" onSubmit={submit}>
      <TextField defaultValue={defaultValues?.name} id="place-name" label="Name" name="name" required />
      <SelectField defaultValue={defaultValues?.style} id="place-style" label="Style" name="style">
        {PlaceStylesEnumValues.map(style => (
          <option key={style} value={style}>
            {PLACE_STYLE_LABELS[style]}
          </option>
        ))}
      </SelectField>
      <TextField
        defaultValue={defaultValues?.sleeps}
        id="place-sleeps"
        label="Sleeps"
        min={1}
        name="sleeps"
        required
        type="number"
      />
      <LocalizedTextFields defaultValues={defaultValues?.localizedTexts} />
      <Button className="w-full" disabled={pending} type="submit">
        {pending ? 'Saving...' : submitLabel}
      </Button>
      {failed && <Notice tone="error">We could not save this place. Please try again.</Notice>}
    </form>
  )
}
