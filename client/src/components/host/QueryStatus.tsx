import { ApiError } from '../../api/backend/ApiError'
import { Notice } from '../Notice'

// What to show while a record has not arrived (error null) or could not be loaded
export function QueryStatus({ error, noun }: { error: Error | null; noun: string }) {
  if (!error) return <Notice>Loading {noun}...</Notice>

  return (
    <Notice tone="error">
      {error instanceof ApiError && error.status === 404
        ? `That ${noun} was not found.`
        : `We could not load this ${noun} right now.`}
    </Notice>
  )
}
