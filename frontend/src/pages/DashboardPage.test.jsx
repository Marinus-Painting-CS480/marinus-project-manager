import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { projects } from '../api/client.js'
import { officeUser, renderWithProviders } from '../test/renderWithProviders.jsx'
import DashboardPage from './DashboardPage.jsx'

describe('DashboardPage', () => {
  it('displays date-only due dates without shifting them to the previous day', async () => {
    vi.stubEnv('TZ', 'America/Denver')
    vi.spyOn(projects, 'summary').mockResolvedValue({})
    vi.spyOn(projects, 'list').mockResolvedValue([
      {
        id: 12,
        title: 'Date check',
        customer_name: 'Sample Customer',
        site_address: '123 Main St',
        status: 'waiting_for_estimate',
        estimate_due_date: '2026-12-09',
      },
    ])

    try {
      renderWithProviders(<DashboardPage />, { route: '/dashboard', user: officeUser })
      expect(await screen.findByText('Dec 9, 2026')).toBeInTheDocument()
    } finally {
      vi.unstubAllEnvs()
    }
  })
})
