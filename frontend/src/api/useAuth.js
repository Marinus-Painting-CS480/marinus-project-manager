// Who is signed in, plus sign-in / sign-out / language actions, as TanStack Query hooks.
// The server decides what each role may do; the role here only picks which menu to show.
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { ApiError, auth, users } from './client.js'
import { ME_KEY } from './queryClient.js'

export const USERS_KEY = ['users']
export const OFFICE_ROLES = ['owner', 'estimator']

export const isOffice = (user) => OFFICE_ROLES.includes(user?.role)
export const isOwner = (user) => user?.role === 'owner'
export const isCustomer = (user) => user?.role === 'customer'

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

export function useSignup() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: auth.signup,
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

export function useUsers({ enabled = true } = {}) {
  return useQuery({
    queryKey: USERS_KEY,
    queryFn: () => users.list(),
    enabled,
  })
}

export function useUpdateUserRole() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, role, customer_id }) =>
      users.updateRole(id, { role, customer_id }),
    onSuccess: (updatedUser) => {
      queryClient.setQueryData(USERS_KEY, (currentUsers) =>
        currentUsers?.map((user) => (user.id === updatedUser.id ? updatedUser : user)),
      )
      queryClient.setQueryData(ME_KEY, (currentUser) =>
        currentUser?.id === updatedUser.id
          ? {
              ...currentUser,
              role: updatedUser.role,
              customer_id: updatedUser.customer_id,
            }
          : currentUser,
      )
    },
  })
}
