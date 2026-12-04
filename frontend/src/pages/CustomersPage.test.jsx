import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { customers } from '../api/client.js'
import { officeUser, renderWithProviders } from '../test/renderWithProviders.jsx'
import CustomersPage from './CustomersPage.jsx'

describe('CustomersPage', () => {
  it('creates a customer and updates an existing customer', async () => {
    const user = userEvent.setup()
    const existing = { id: 8, name: 'Alex Rivera', email: 'alex@example.test', phone: '555-0100' }
    vi.spyOn(customers, 'search').mockResolvedValue([existing])
    const create = vi.spyOn(customers, 'create').mockResolvedValue(existing)
    const update = vi.spyOn(customers, 'update').mockResolvedValue({
      ...existing,
      phone: '555-0199',
    })
    renderWithProviders(<CustomersPage />, { route: '/customers', user: officeUser })

    await user.type(await screen.findByLabelText('Customer name'), 'Alex Rivera')
    await user.type(screen.getByLabelText('Email'), 'alex@example.test')
    await user.type(screen.getByLabelText('Phone'), '555-0100')
    await user.click(screen.getByRole('button', { name: 'Save customer' }))

    await waitFor(() =>
      expect(create).toHaveBeenCalledWith({
        name: 'Alex Rivera',
        email: 'alex@example.test',
        phone: '555-0100',
      }),
    )

    await user.click(await screen.findByRole('button', { name: /Alex Rivera/ }))
    const phone = screen.getByLabelText('Phone')
    await user.clear(phone)
    await user.type(phone, '555-0199')
    await user.click(screen.getByRole('button', { name: 'Save customer' }))

    await waitFor(() =>
      expect(update).toHaveBeenCalledWith(8, {
        name: 'Alex Rivera',
        email: 'alex@example.test',
        phone: '555-0199',
      }),
    )
  })
})
