import { useState, type FormEvent } from 'react'
import {
  ApplianceTypesEnumValues,
  BathOrShowerStylesEnumValues,
  BedTypesEnumValues,
  RoomTypesEnumValues,
  type ApplianceTypesEnum,
  type BathOrShowerStylesEnum,
  type BedTypesEnum,
  type RoomTypesEnum,
} from '../../api/enums'
import { APPLIANCE_LABELS, BATH_OR_SHOWER_STYLE_LABELS, BED_TYPE_LABELS, ROOM_TYPE_LABELS } from '../../lib/labels'
import { localizedTextsFrom, type LocalizedText } from '../../lib/localizedTexts'
import { Button } from '../Button'
import { CheckboxField, SelectField, TextField } from '../Field'
import { Notice } from '../Notice'
import { LocalizedTextFields } from './LocalizedTextFields'

export type RoomValues = {
  type: RoomTypesEnum
  position?: number
  bathOrShowerStyle?: BathOrShowerStylesEnum
  bedTypes?: BedTypesEnum[]
  appliances?: ApplianceTypesEnum[]
  localizedTexts: LocalizedText[]
}

export function RoomForm({
  defaultValues,
  submitLabel,
  pending,
  failed,
  onSubmit,
}: {
  // present when editing: a Room's type is fixed once it exists
  defaultValues?: {
    type: RoomTypesEnum
    position: number | null
    bathOrShowerStyle?: BathOrShowerStylesEnum | null
    bedTypes?: BedTypesEnum[]
    appliances?: ApplianceTypesEnum[]
    localizedTexts: LocalizedText[]
  }
  submitLabel: string
  pending: boolean
  failed: boolean
  onSubmit: (values: RoomValues) => void
}) {
  // controlled, because which fields follow depends on it
  const [type, setType] = useState<RoomTypesEnum>(defaultValues?.type ?? 'Bedroom')

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const position = String(form.get('position'))

    onSubmit({
      type,
      ...(position ? { position: Number(position) } : {}),
      ...typeFields(type, form),
      localizedTexts: localizedTextsFrom(form),
    })
  }

  return (
    <form className="border-line max-w-2xl space-y-5 border bg-white p-6" onSubmit={submit}>
      {defaultValues ? (
        <p className="text-ink-soft text-sm">
          Type: <strong>{ROOM_TYPE_LABELS[type]}</strong>
        </p>
      ) : (
        <SelectField id="room-type" label="Type" onChange={event => setType(event.target.value as RoomTypesEnum)} value={type}>
          {RoomTypesEnumValues.map(option => (
            <option key={option} value={option}>
              {ROOM_TYPE_LABELS[option]}
            </option>
          ))}
        </SelectField>
      )}

      <TypeFields defaultValues={defaultValues} type={type} />

      <TextField
        defaultValue={defaultValues?.position ?? ''}
        id="room-position"
        label="Position (optional)"
        min={1}
        name="position"
        type="number"
      />
      <LocalizedTextFields defaultValues={defaultValues?.localizedTexts} />

      <Button className="w-full" disabled={pending} type="submit">
        {pending ? 'Saving...' : submitLabel}
      </Button>
      {failed && <Notice tone="error">We could not save this room. Please try again.</Notice>}
    </form>
  )
}

// the fields only this type of Room has
function typeFields(type: RoomTypesEnum, form: FormData): Partial<RoomValues> {
  switch (type) {
    case 'Bathroom':
      return { bathOrShowerStyle: String(form.get('bathOrShowerStyle')) as BathOrShowerStylesEnum }
    case 'Bedroom':
      // a room can have several beds of one type
      return {
        bedTypes: BedTypesEnumValues.flatMap(bedType =>
          Array<BedTypesEnum>(Number(form.get(`beds-${bedType}`))).fill(bedType),
        ),
      }
    case 'Kitchen':
      return { appliances: ApplianceTypesEnumValues.filter(appliance => form.has(`appliance-${appliance}`)) }
    case 'Den':
    case 'LivingRoom':
      return {}
    default: {
      const _never: never = type
      throw new Error(`Unhandled room type: ${String(_never)}`)
    }
  }
}

function TypeFields({
  type,
  defaultValues,
}: {
  type: RoomTypesEnum
  defaultValues?: {
    bathOrShowerStyle?: BathOrShowerStylesEnum | null
    bedTypes?: BedTypesEnum[]
    appliances?: ApplianceTypesEnum[]
  }
}) {
  switch (type) {
    case 'Bathroom':
      return (
        <SelectField
          defaultValue={defaultValues?.bathOrShowerStyle ?? undefined}
          id="bath-or-shower-style"
          label="Bath or shower"
          name="bathOrShowerStyle"
        >
          {BathOrShowerStylesEnumValues.map(style => (
            <option key={style} value={style}>
              {BATH_OR_SHOWER_STYLE_LABELS[style]}
            </option>
          ))}
        </SelectField>
      )
    case 'Bedroom':
      return (
        <fieldset className="grid grid-cols-3 gap-3">
          <legend className="text-ink-soft mb-2 text-sm font-medium">Number of beds</legend>
          {BedTypesEnumValues.map(bedType => (
            <TextField
              defaultValue={defaultValues?.bedTypes?.filter(bed => bed === bedType).length ?? 0}
              id={`beds-${bedType}`}
              key={bedType}
              label={BED_TYPE_LABELS[bedType]}
              max={20}
              min={0}
              name={`beds-${bedType}`}
              type="number"
            />
          ))}
        </fieldset>
      )
    case 'Kitchen':
      return (
        <fieldset className="grid grid-cols-2 gap-3">
          <legend className="text-ink-soft mb-2 text-sm font-medium">Appliances</legend>
          {ApplianceTypesEnumValues.map(appliance => (
            <CheckboxField
              defaultChecked={defaultValues?.appliances?.includes(appliance)}
              id={`appliance-${appliance}`}
              key={appliance}
              label={APPLIANCE_LABELS[appliance]}
              name={`appliance-${appliance}`}
            />
          ))}
        </fieldset>
      )
    case 'Den':
    case 'LivingRoom':
      return null
    default: {
      const _never: never = type
      throw new Error(`Unhandled room type: ${String(_never)}`)
    }
  }
}
