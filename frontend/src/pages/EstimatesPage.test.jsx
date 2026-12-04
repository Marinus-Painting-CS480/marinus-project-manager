import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { projects } from '../api/client.js'
import { officeUser, renderWithProviders } from '../test/renderWithProviders.jsx'
import EstimatesPage from './EstimatesPage.jsx'

describe('EstimatesPage', () => {
  it('distinguishes a sent proposal from work that still needs estimating', async () => {
    vi.spyOn(projects, 'list').mockResolvedValue([
      {
        id: 12,
        title: 'Proposal awaiting customer',
        customer_name: 'Sample Customer',
        site_address: '123 Main St',
        status: 'proposal_sent',
        estimate_due_date: null,
        is_overdue: false,
      },
      {
        id: 13,
        title: 'New estimate',
        customer_name: 'Another Customer',
        site_address: '456 Main St',
        status: 'estimating',
        estimate_due_date: null,
        is_overdue: false,
      },
    ])
    renderWithProviders(<EstimatesPage />, { route: '/estimates', user: officeUser })

    expect(await screen.findByRole('link', { name: 'Review sent proposal' })).toHaveAttribute(
      'href',
      '/projects/12/estimate',
    )
    expect(screen.getByRole('link', { name: 'Prepare estimate' })).toHaveAttribute(
      'href',
      '/projects/13/estimate',
    )
  })
})
