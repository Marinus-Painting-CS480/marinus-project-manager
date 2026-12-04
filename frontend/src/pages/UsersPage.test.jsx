import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { customers, users } from '../api/client.js'
import { fieldUser, ownerUser, renderWithProviders } from '../test/renderWithProviders.jsx'
import UsersPage from './UsersPage.jsx'

describe('UsersPage', () => {
  it('lets an owner update a team member role', async () => {
    vi.spyOn(users, 'list').mockResolvedValue([fieldUser])
    vi.spyOn(users, 'updateRole').mockResolvedValue({ ...fieldUser, role: 'estimator' })
    renderWithProviders(<UsersPage />, { route: '/users', user: ownerUser })

    const user = userEvent.setup()
    await user.selectOptions(await screen.findByLabelText('Role for Test Painter'), 'estimator')
    await user.click(screen.getByRole('button', { name: 'Save' }))

    await waitFor(() =>
      expect(users.updateRole).toHaveBeenCalledWith(fieldUser.id, {
        role: 'estimator',
        customer_id: null,
      }),
    )
    expect(await screen.findByLabelText('Role for Test Painter')).toHaveValue('estimator')
  })

  it('lets an owner correct an account to customer and link its customer record', async () => {
    vi.spyOn(users, 'list').mockResolvedValue([fieldUser])
    vi.spyOn(customers, 'search').mockResolvedValue([
      { id: 9, name: 'Sample Customer', email: 'sample@example.test' },
    ])
    const updateRole = vi.spyOn(users, 'updateRole').mockResolvedValue({
      ...fieldUser,
      role: 'customer',
      customer_id: 9,
    })
    renderWithProviders(<UsersPage />, { route: '/users', user: ownerUser })

    const user = userEvent.setup()
    await user.selectOptions(await screen.findByLabelText('Role for Test Painter'), 'customer')
    await user.selectOptions(
      await screen.findByLabelText('Customer record for Test Painter'),
      '9',
    )
    await user.click(screen.getByRole('button', { name: 'Save' }))

    await waitFor(() =>
      expect(updateRole).toHaveBeenCalledWith(fieldUser.id, {
        role: 'customer',
        customer_id: 9,
      }),
    )
  })

  it('does not render user management for non-owners', () => {
    renderWithProviders(<UsersPage />, { route: '/users', user: fieldUser })
    expect(screen.queryByRole('heading', { name: 'User management' })).not.toBeInTheDocument()
  })
})
