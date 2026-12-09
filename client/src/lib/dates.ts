import { DateTime } from 'luxon'

// Calendar dates cross the API as ISO strings (YYYY-MM-DD), which also sort
// chronologically as strings
export function isoDate(date: DateTime) {
  const value = date.toISODate()
  if (!value) throw new Error(`Invalid calendar date: ${date.invalidExplanation}`)
  return value
}

export const today = () => isoDate(DateTime.local())
