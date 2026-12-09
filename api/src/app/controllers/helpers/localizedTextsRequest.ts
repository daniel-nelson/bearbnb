import LocalizedText from '#models/LocalizedText.js'
import { DreamParamSafeColumnNames } from '@rvoh/dream/types'
import { OpenAPI } from '@rvoh/psychic'

// the `localizedTexts` array that Host, Place and Room writes accept
export const localizedTextParams: DreamParamSafeColumnNames<LocalizedText>[] = ['locale', 'title', 'markdown']

export const localizedTextsRequestBody = {
  localizedTexts: {
    type: 'array' as const,
    items: OpenAPI.forDream(LocalizedText, { params: localizedTextParams, required: localizedTextParams }),
  },
}
