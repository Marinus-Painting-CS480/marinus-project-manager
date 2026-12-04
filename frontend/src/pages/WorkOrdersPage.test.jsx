import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { workOrders } from '../api/client.js'
import { fieldUser, ownerUser, renderWithProviders } from '../test/renderWithProviders.jsx'
import WorkOrdersPage from './WorkOrdersPage.jsx'

const assignedJob = {
  id: 24,
  status: 'scheduled',
  project: {
    id: 11,
    title: 'Living room repaint',
    site_address: '123 Main St',
    project_type: 'interior',
    customer_name: 'Sample Customer',
  },
  schedule: {
    start_date: '2030-07-12',
    arrival_time: null,
    estimated_working_days: null,
    allowed_work_window: '',
    completion_deadline: null,
  },
  crew: [{ name: 'Ivan Marin', is_person_in_charge: true }],
  warnings: [],
  contract_amount: null,
}

describe('WorkOrdersPage', () => {
  it('shows all assigned jobs, including completed assignments', async () => {
    vi.spyOn(workOrders, 'list').mockImplementation(async (status) =>
      status === 'completed'
        ? [
            {
              ...assignedJob,
              id: 25,
              status: 'completed',
              project: { ...assignedJob.project, title: 'Completed repaint' },
            },
          ]
        : [assignedJob],
    )
    renderWithProviders(<WorkOrdersPage />, { route: '/work-orders', user: fieldUser })

    expect(await screen.findByText('Living room repaint')).toBeInTheDocument()
    expect(await screen.findByText('Completed repaint')).toBeInTheDocument()
    expect(screen.getAllByText('Jul 12, 2030')).toHaveLength(2)
    expect(screen.getByText('Completed')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Assign crew' })).not.toBeInTheDocument()
    expect(workOrders.list).toHaveBeenCalledWith('completed')
  })

  it('gives office users a direct link to the crew assignment form', async () => {
    vi.spyOn(workOrders, 'list').mockResolvedValue([assignedJob])
    renderWithProviders(<WorkOrdersPage />, { route: '/work-orders', user: ownerUser })

    expect(await screen.findByRole('link', { name: 'Assign crew' })).toHaveAttribute(
      'href',
      '/work-orders/24#crew-assignment',
    )
  })

  it('tells an employee when they have no assigned jobs', async () => {
    vi.spyOn(workOrders, 'list').mockResolvedValue([])
    renderWithProviders(<WorkOrdersPage />, { route: '/work-orders', user: fieldUser })

    expect(await screen.findByText(/No jobs assigned/)).toBeInTheDocument()
  })
})
