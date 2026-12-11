// What a failed API request throws (see the error interceptor in client.ts)
export class ApiError extends Error {
  readonly status: number | undefined
  readonly body: unknown

  constructor(status: number | undefined, body: unknown) {
    super(`API request failed with status ${status ?? 'unknown'}`)
    this.status = status
    this.body = body
  }
}
