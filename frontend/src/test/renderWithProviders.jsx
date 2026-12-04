// Renders a component with the same providers the real app has (query cache + router).
// Pass `user` to start signed in (an object) or signed out (null); leave it out to let the
// component ask the (mocked) server.
import { QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router'

import { createQueryClient, ME_KEY } from '../api/queryClient.js'

export const officeUser = {
  id: 1,
  email: 'estimator@test.local',
  name: 'Test Estimator',
  role: 'estimator',
  locale: 'en',
  is_staff: false,
}

export const fieldUser = {
  ...officeUser,
  id: 2,
  email: 'painter@test.local',
  name: 'Test Painter',
  role: 'employee',
}

export const ownerUser = {
  ...officeUser,
  email: 'owner@test.local',
  name: 'Test Owner',
  role: 'owner',
}

export function renderWithProviders(ui, { route = '/', user } = {}) {
  const queryClient = createQueryClient()
  queryClient.setDefaultOptions({ queries: { retry: false }, mutations: { retry: false } })
  if (user !== undefined) queryClient.setQueryData(ME_KEY, user)

  const result = render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
    </QueryClientProvider>,
  )
  return { queryClient, ...result }
}
