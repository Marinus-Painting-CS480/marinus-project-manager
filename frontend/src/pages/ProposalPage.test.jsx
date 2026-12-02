import { screen } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { describe, expect, it, vi } from 'vitest'

import { ApiError, auth, publicLinks } from '../api/client.js'
import { publicProposal } from '../test/fixtures.js'
import { renderWithProviders } from '../test/renderWithProviders.jsx'
import ProposalPage from './ProposalPage.jsx'

function renderProposal() {
  vi.spyOn(auth, 'me').mockRejectedValue(new ApiError(401, 'Unauthorized')) // a customer
  return renderWithProviders(
    <Routes>
      <Route path="/p/:token" element={<ProposalPage />} />
    </Routes>,
    { route: '/p/test-token' },
  )
}

describe('ProposalPage', () => {
  it('shows the customer the proposal without signing in', async () => {
    const get = vi.spyOn(publicLinks, 'proposal').mockResolvedValue(publicProposal)
    renderProposal()

    expect(await screen.findByText('Test Residence')).toBeInTheDocument()
    expect(get).toHaveBeenCalledWith('test-token')
    expect(screen.getByText('Prepared for Test Customer · Version 2')).toBeInTheDocument()
    expect(screen.getByText('$850.00', { selector: 'p.text-4xl' })).toBeInTheDocument()
    expect(screen.getByText('Living room – Walls and ceiling')).toBeInTheDocument()
    expect(screen.getByText('Optional items: $240.00 more')).toBeInTheDocument()
    expect(screen.getByText('Garage – Floor')).toBeInTheDocument()
    expect(screen.getByText('Payment due on completion.')).toBeInTheDocument()
  })

  it('shows approval as coming soon, with the buttons disabled', async () => {
    vi.spyOn(publicLinks, 'proposal').mockResolvedValue(publicProposal)
    renderProposal()
    expect(await screen.findByRole('button', { name: '✓ Approve and sign' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Request changes' })).toBeDisabled()
    expect(screen.getByText(/coming soon/)).toBeInTheDocument()
  })

  it('shows who signed an approved proposal', async () => {
    vi.spyOn(publicLinks, 'proposal').mockResolvedValue({
      ...publicProposal,
      status: 'approved',
      approval: {
        signer_name: 'Test Customer',
        signed_at: '2026-12-02T15:00:00Z',
        final_amount: '1090.00',
        selected_item_ids: [12],
      },
    })
    renderProposal()
    expect(await screen.findByText(/Approved and signed by Test Customer/)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: '✓ Approve and sign' })).not.toBeInTheDocument()
  })

  it('explains an expired or revoked link (410)', async () => {
    vi.spyOn(publicLinks, 'proposal').mockRejectedValue(new ApiError(410, 'Gone'))
    renderProposal()
    expect(await screen.findByRole('alert')).toHaveTextContent(/no longer available/)
  })

  it('explains a link that was copied wrong (404)', async () => {
    vi.spyOn(publicLinks, 'proposal').mockRejectedValue(new ApiError(404, 'Not found'))
    renderProposal()
    expect(await screen.findByRole('alert')).toHaveTextContent(/isn't valid/)
  })
})
