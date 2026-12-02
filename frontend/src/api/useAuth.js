// Who is signed in, plus sign-in / sign-out / language actions, as TanStack Query hooks.
// The server decides what each role may do; the role here only picks which menu to show.
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { ApiError, auth } from './client.js'
import { ME_KEY } from './queryClient.js'

export const OFFICE_ROLES = ['owner', 'estimator']

export const isOffice = (user) => OFFICE_ROLES.includes(user?.role)

// The current user, or null when nobody is signed in.
export function useCurrentUser() {
  return useQuery({
    queryKey: ME_KEY,
    queryFn: async () => {
      try {
        return await auth.me()
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) return null
        throw error
      }
    },
    staleTime: 5 * 60 * 1000,
  })
}

export function useLogin() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ email, password }) => auth.login(email, password),
    onSuccess: (user) => queryClient.setQueryData(ME_KEY, user),
  })
}

export function useLogout() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => auth.logout(),
    // Even if the request fails, forget everything this person loaded on this device.
    onSettled: () => {
      queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== ME_KEY[0] })
      queryClient.setQueryData(ME_KEY, null)
    },
  })
}

export function useSetLocale() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (locale) => auth.setLocale(locale),
    onSuccess: (user) => queryClient.setQueryData(ME_KEY, user),
  })
}
