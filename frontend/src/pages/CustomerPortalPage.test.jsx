import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router'
import { describe, expect, it, vi } from 'vitest'

import { customerPortal } from '../api/client.js'
import { renderWithProviders } from '../test/renderWithProviders.jsx'
import CustomerEstimatePage from './CustomerEstimatePage.jsx'
import CustomerPortalPage from './CustomerPortalPage.jsx'

const customerUser = {
  id: 8,
  email: 'customer@example.test',
  name: 'Casey Customer',
  role: 'customer',
  customer_id: 4,
  locale: 'en',
}

const proposal = {
  id: 17,
  project_title: 'Exterior repaint',
  version: 1,
  status: 'sent',
  approval: null,
  snapshot: {
    project: { title: 'Exterior repaint', site_address: '10 Sample Road' },
    tier: { name: 'Standard', description: 'Approved standard finish' },
    items: [
      { id: 11, area: 'Siding', description: 'Paint siding', line_total: '1200.00' },
      { id: 12, area: 'Trim', description: 'Paint trim', line_total: '250.00', optional: true },
    ],
    exclusions: [],
    terms: 'Work will be completed during agreed hours.',
    base_total: '1200.00',
    optional_total: '250.00',
  },
}

describe('customer portal', () => {
  it('shows linked estimates and approved work orders', async () => {
    vi.spyOn(customerPortal, 'proposals').mockResolvedValue([proposal])
    vi.spyOn(customerPortal, 'workOrders').mockResolvedValue([
      {
        id: 22,
        status: 'scheduled',
        project: { id: 3, title: 'Exterior repaint', site_address: '10 Sample Road' },
        tier: { name: 'Standard', description: 'Approved standard finish' },
        schedule: { start_date: '2030-05-01' },
        scope: [{ area: 'Siding', items: [{ description: 'Paint siding' }] }],
      },
    ])
    renderWithProviders(<CustomerPortalPage />, { route: '/customer/portal', user: customerUser })

    expect(await screen.findAllByText('Exterior repaint')).toHaveLength(2)
    expect(screen.getByText('Paint siding')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Review estimate' })).toHaveAttribute(
      'href',
      '/customer/portal/proposals/17',
    )
  })

  it('lets the linked customer select options and approve an estimate', async () => {
    const user = userEvent.setup()
    vi.spyOn(customerPortal, 'proposal').mockResolvedValue(proposal)
    const approve = vi.spyOn(customerPortal, 'approve').mockResolvedValue({
      final_amount: '1450.00',
      work_order_path: null,
    })
    renderWithProviders(
      <Routes>
        <Route path="/customer/portal/proposals/:proposalId" element={<CustomerEstimatePage />} />
      </Routes>,
      { route: '/customer/portal/proposals/17', user: customerUser },
    )

    expect(await screen.findByRole('heading', { name: 'Exterior repaint' })).toBeInTheDocument()
    await user.click(screen.getByLabelText(/Paint trim/))
    await user.type(
      screen.getByLabelText('Type your name as your electronic signature'),
      'Casey Customer',
    )
    await user.click(screen.getByLabelText('I have reviewed this proposal and agree to its terms.'))
    await user.click(screen.getByRole('button', { name: 'Sign and approve' }))

    await waitFor(() =>
      expect(approve).toHaveBeenCalledWith('17', {
        signer_name: 'Casey Customer',
        signature: 'Casey Customer',
        selected_optional_item_ids: [12],
        accept_terms: true,
      }),
    )
  })
})
