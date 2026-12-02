// The app's TanStack Query cache.
// If the server ever answers 401 (session expired, signed out in another tab), forget the current
// user; RequireAuth then sends the person back to the login page.
import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query'

import { ApiError } from './client.js'

export const ME_KEY = ['auth', 'me']

const isClientError = (error) => error instanceof ApiError && error.status < 500

export function createQueryClient() {
  const queryClient = new QueryClient({
    queryCache: new QueryCache({ onError: (error) => signOutOn401(error) }),
    mutationCache: new MutationCache({ onError: (error) => signOutOn401(error) }),
    defaultOptions: {
      // Retrying a 4xx (not signed in, not allowed, invalid input) never helps.
      queries: { retry: (failures, error) => !isClientError(error) && failures < 2 },
    },
  })

  function signOutOn401(error) {
    if (error instanceof ApiError && error.status === 401) queryClient.setQueryData(ME_KEY, null)
  }

  return queryClient
}
