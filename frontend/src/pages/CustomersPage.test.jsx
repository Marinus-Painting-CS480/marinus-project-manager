import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { customers } from '../api/client.js'
import { officeUser, renderWithProviders } from '../test/renderWithProviders.jsx'
import CustomersPage from './CustomersPage.jsx'

const sample = [
  { id: 1, name: 'Sample Co', email: 'office@sample.test', phone: '555-0101' },
  { id: 2, name: 'Test Customer', email: '', phone: '' },
]

describe('CustomersPage', () => {
  it('lists customers with email and phone links', async () => {
    vi.spyOn(customers, 'search').mockResolvedValue(sample)
    renderWithProviders(<CustomersPage />, { user: officeUser })

    const table = await screen.findByRole('table')
    expect(within(table).getAllByRole('row')).toHaveLength(3)
    expect(screen.getByRole('link', { name: 'office@sample.test' })).toHaveAttribute(
      'href',
      'mailto:office@sample.test',
    )
    expect(screen.getByRole('link', { name: '555-0101' })).toHaveAttribute('href', 'tel:555-0101')
    expect(screen.getByText('2 customers')).toBeInTheDocument()
    expect(customers.search).toHaveBeenCalledWith('')
  })

  it('searches as you type', async () => {
    const search = vi.spyOn(customers, 'search').mockResolvedValue(sample)
    renderWithProviders(<CustomersPage />, { user: officeUser })
    await screen.findByRole('table')

    search.mockResolvedValue([sample[0]])
    await userEvent.setup().type(screen.getByLabelText('Search by name, email or phone'), 'Sample')
    await waitFor(() => expect(search).toHaveBeenLastCalledWith('Sample'))
    expect(await screen.findByText('1 customer')).toBeInTheDocument()
    expect(screen.queryByText('Test Customer')).not.toBeInTheDocument()
  })

  it('says when a search finds nobody', async () => {
    const search = vi.spyOn(customers, 'search').mockResolvedValue(sample)
    renderWithProviders(<CustomersPage />, { user: officeUser })
    await screen.findByRole('table')

    search.mockResolvedValue([])
    await userEvent.setup().type(screen.getByLabelText('Search by name, email or phone'), 'zzz')
    expect(await screen.findByText('No customers match that search.')).toBeInTheDocument()
  })

  it('explains when the list is cut off at 100', async () => {
    const many = Array.from({ length: 100 }, (_, i) => ({
      id: i + 1,
      name: `Customer ${i + 1}`,
      email: '',
      phone: '',
    }))
    vi.spyOn(customers, 'search').mockResolvedValue(many)
    renderWithProviders(<CustomersPage />, { user: officeUser })
    expect(await screen.findByText(/Showing the first 100/)).toBeInTheDocument()
  })
})
