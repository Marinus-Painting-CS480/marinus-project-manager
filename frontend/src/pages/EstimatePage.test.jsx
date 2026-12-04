import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router'
import { describe, expect, it, vi } from 'vitest'

import { estimates } from '../api/client.js'
import { officeUser, renderWithProviders } from '../test/renderWithProviders.jsx'
import EstimatePage from './EstimatePage.jsx'

const estimate = {
  id: 21,
  project_id: 12,
  project_title: 'Kitchen repaint',
  project_status: 'estimating',
  tier: null,
  labor_allocation_percent: '30.00',
  material_allocation_percent: '10.00',
  office_cost_percent: '10.00',
  terms: 'Work will be completed during agreed hours.',
  items: [
    {
      id: 31,
      scope_item_id: 18,
      area_name: 'Kitchen',
      description: 'Paint kitchen walls',
      unit_price: '100.00',
      quantity: '3.00',
      optional: false,
      estimated_material_cost: '20.00',
      line_total: '300.00',
    },
  ],
  totals: {
    base_total: '300.00',
    optional_total: '0.00',
    contract_total: '300.00',
    estimated_labor: '90.00',
    estimated_material: '30.00',
    estimated_office_cost: '30.00',
    estimated_margin: '150.00',
  },
  proposals: [],
}

describe('EstimatePage', () => {
  it('saves edited estimate data before sending a proposal link', async () => {
    const user = userEvent.setup()
    const savedEstimate = { ...estimate, items: [{ ...estimate.items[0], unit_price: '125.00' }] }
    vi.spyOn(estimates, 'start').mockResolvedValue(estimate)
    vi.spyOn(estimates, 'tiers').mockResolvedValue([
      { id: 4, name: 'Standard', description: 'Approved standard finish', version: 1, active: true },
    ])
    const save = vi.spyOn(estimates, 'save').mockResolvedValue(savedEstimate)
    const send = vi.spyOn(estimates, 'send').mockResolvedValue({
      url: 'https://marinus.example/p/proposal-token',
      path: '/p/proposal-token',
      proposal: { id: 34, version: 1, status: 'sent' },
    })
    renderWithProviders(
      <Routes>
        <Route path="/projects/:projectId/estimate" element={<EstimatePage />} />
      </Routes>,
      {
      route: '/projects/12/estimate',
      user: officeUser,
      },
    )

    expect(await screen.findByRole('heading', { name: 'Kitchen repaint' })).toBeInTheDocument()
    await user.selectOptions(screen.getByLabelText('Quality and finish tier'), '4')
    const price = screen.getByLabelText('Unit price')
    await user.clear(price)
    await user.type(price, '125')
    await user.click(screen.getByRole('button', { name: 'Save and send proposal' }))

    await waitFor(() => expect(send).toHaveBeenCalledWith(21))
    expect(save).toHaveBeenCalledWith(21, {
      tier_id: 4,
      labor_allocation_percent: '30.00',
      material_allocation_percent: '10.00',
      office_cost_percent: '10.00',
      terms: 'Work will be completed during agreed hours.',
      items: [
        {
          id: 31,
          scope_item_id: 18,
          description: 'Paint kitchen walls',
          unit_price: '125',
          quantity: '3.00',
          optional: false,
          estimated_material_cost: '20.00',
        },
      ],
    })
    expect(await screen.findByText('https://marinus.example/p/proposal-token')).toBeInTheDocument()
  })
})
