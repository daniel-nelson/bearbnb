import { QueryClient } from '@tanstack/react-query'
import { ApiError } from '../api/backend/ApiError'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // retry once, but not a refusal (4xx), which will only be refused again
      retry: (failureCount, error) => {
        const refused = error instanceof ApiError && error.status !== undefined && error.status < 500
        return !refused && failureCount < 1
      },
    },
  },
})
