import { LocalesEnumValues, type LocalesEnum } from '../api/enums'

// Visitors fall back to this locale, so every localized record has its text
export const DEFAULT_LOCALE: LocalesEnum = 'en-US'

export const LOCALE_NAMES: Record<LocalesEnum, string> = {
  'en-US': 'English',
  'es-ES': 'Spanish',
}

export type LocalizedText = { locale: LocalesEnum; title: string | null; markdown: string | null }

// The localizedTexts payload from the inputs <LocalizedTextFields> renders
export function localizedTextsFrom(form: FormData): LocalizedText[] {
  return LocalesEnumValues.flatMap(locale => {
    const title = form.get(`title-${locale}`)
    const markdown = form.get(`markdown-${locale}`)
    // this locale's fields are not on the form, or were left empty
    if (title === null || (locale !== DEFAULT_LOCALE && !title && !markdown)) return []

    return [{ locale, title: String(title) || null, markdown: String(markdown) || null }]
  })
}
