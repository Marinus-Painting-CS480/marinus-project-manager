import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { auth, customerPortal, workOrders } from './api/client.js'
import { fieldUser, renderWithProviders } from './test/renderWithProviders.jsx'
import App from './App.jsx'

describe('App routes', () => {
  it('sends field staff to their assigned work orders on entry', async () => {
    vi.spyOn(workOrders, 'list').mockResolvedValue([])
    renderWithProviders(<App />, { route: '/', user: fieldUser })

    expect(await screen.findByRole('heading', { name: 'My assigned jobs' })).toBeInTheDocument()
    expect(await screen.findByText(/No jobs assigned/)).toBeInTheDocument()
  })

  it('keeps a customer signed-in route while their account is loading', async () => {
    vi.spyOn(auth, 'me').mockResolvedValue({
      id: 8,
      email: 'customer@example.test',
      name: 'Casey Customer',
      role: 'customer',
      customer_id: 4,
      locale: 'en',
    })
    vi.spyOn(customerPortal, 'proposal').mockResolvedValue({
      id: 17,
      version: 1,
      status: 'sent',
      approval: null,
      snapshot: {
        project: { title: 'Exterior repaint', site_address: '10 Sample Road' },
        tier: { name: 'Standard', description: 'Approved standard finish' },
        items: [],
        exclusions: [],
        terms: 'Work will be completed during agreed hours.',
        base_total: '1200.00',
        optional_total: '0.00',
      },
    })
    renderWithProviders(<App />, { route: '/customer/portal/proposals/17' })

    expect(
      await screen.findByLabelText('Type your name as your electronic signature'),
    ).toBeInTheDocument()
  })
})
