import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router'
import { describe, expect, it, vi } from 'vitest'

import { publicLinks } from '../api/client.js'
import { renderWithProviders } from '../test/renderWithProviders.jsx'
import PublicProposalPage from './PublicProposalPage.jsx'

const proposal = {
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

describe('PublicProposalPage', () => {
  it('lets the customer select optional work, accept terms and approve with one signature field', async () => {
    const user = userEvent.setup()
    vi.spyOn(publicLinks, 'proposal').mockResolvedValue(proposal)
    const approve = vi.spyOn(publicLinks, 'approve').mockResolvedValue({ work_order_path: null })
    renderWithProviders(
      <Routes>
        <Route path="/p/:token" element={<PublicProposalPage />} />
      </Routes>,
      { route: '/p/proposal-token' },
    )

    expect(await screen.findByRole('heading', { name: 'Painting proposal' })).toBeInTheDocument()
    expect(screen.getByText('Paint siding')).toBeInTheDocument()
    expect(screen.getByText('Paint trim')).toBeInTheDocument()
    expect(screen.getAllByLabelText('Type your name as your electronic signature')).toHaveLength(1)

    await user.click(screen.getByLabelText(/Paint trim/))
    await user.type(
      screen.getByLabelText('Type your name as your electronic signature'),
      'Casey Customer',
    )
    await user.click(
      screen.getByLabelText('I have reviewed this proposal and agree to its terms.'),
    )
    await user.click(screen.getByRole('button', { name: 'Sign and approve' }))

    await waitFor(() =>
      expect(approve).toHaveBeenCalledWith('proposal-token', {
        signer_name: 'Casey Customer',
        signature: 'Casey Customer',
        selected_optional_item_ids: [12],
        accept_terms: true,
      }),
    )
  })
})
