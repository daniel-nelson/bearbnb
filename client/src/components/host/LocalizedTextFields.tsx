import { useState } from 'react'
import { LocalesEnumValues, type LocalesEnum } from '../../api/enums'
import { DEFAULT_LOCALE, LOCALE_NAMES, type LocalizedText } from '../../lib/localizedTexts'
import { Button } from '../Button'
import { TextAreaField, TextField } from '../Field'

// The default locale's fields (required), plus any other locale the host adds.
// Read the values back with localizedTextsFrom.
export function LocalizedTextFields({ defaultValues = [] }: { defaultValues?: LocalizedText[] }) {
  const [added, setAdded] = useState<LocalesEnum[]>(() => defaultValues.map(text => text.locale))

  return LocalesEnumValues.map(locale => {
    const isDefault = locale === DEFAULT_LOCALE

    if (!isDefault && !added.includes(locale)) {
      return (
        <Button key={locale} onClick={() => setAdded([...added, locale])} variant="secondary">
          Add {LOCALE_NAMES[locale]}
        </Button>
      )
    }

    const text = defaultValues.find(value => value.locale === locale)

    return (
      <fieldset className="border-line space-y-4 border-t pt-5" key={locale}>
        <legend className="text-muted text-sm font-medium tracking-[0.12em] uppercase">
          {LOCALE_NAMES[locale]}
        </legend>
        <TextField
          defaultValue={text?.title ?? ''}
          id={`title-${locale}`}
          label="Title"
          lang={locale}
          maxLength={255}
          name={`title-${locale}`}
          required={isDefault}
        />
        <TextAreaField
          defaultValue={text?.markdown ?? ''}
          id={`markdown-${locale}`}
          label="Description"
          lang={locale}
          name={`markdown-${locale}`}
          required={isDefault}
        />
        {!isDefault && (
          <Button onClick={() => setAdded(added.filter(other => other !== locale))} variant="secondary">
            Remove {LOCALE_NAMES[locale]}
          </Button>
        )}
      </fieldset>
    )
  })
}
