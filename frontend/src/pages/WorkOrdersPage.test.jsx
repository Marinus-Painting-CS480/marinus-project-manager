import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { workOrders } from '../api/client.js'
import { workOrderDetail, workOrderList } from '../test/fixtures.js'
import { fieldUser, officeUser, renderWithProviders } from '../test/renderWithProviders.jsx'
import WorkOrdersPage from './WorkOrdersPage.jsx'

// Card labels are <p>; status badges with the same words are <span>.
const card = (label) => screen.getByText(label, { selector: 'p' }).closest('div')

describe('WorkOrdersPage', () => {
  it('shows office staff the totals and every work order', async () => {
    vi.spyOn(workOrders, 'list').mockResolvedValue(workOrderList)
    renderWithProviders(<WorkOrdersPage />, { user: officeUser })

    expect(await screen.findByText('WO-41')).toBeInTheDocument()
    expect(within(card('Total work orders')).getByText('2')).toBeInTheDocument()
    expect(within(card('Open')).getByText('1')).toBeInTheDocument()
    expect(within(card('Completed')).getByText('1')).toBeInTheDocument()
    expect(screen.getByText('Scheduled')).toBeInTheDocument()
    expect(screen.getByText('Schedule pending')).toBeInTheDocument()
  })

  it('loads the details only when a work order is opened', async () => {
    vi.spyOn(workOrders, 'list').mockResolvedValue(workOrderList)
    const get = vi.spyOn(workOrders, 'get').mockResolvedValue(workOrderDetail)
    renderWithProviders(<WorkOrdersPage />, { user: officeUser })

    await userEvent.setup().click(await screen.findByText('WO-41'))
    expect(get).toHaveBeenCalledWith(41)
    expect(get).toHaveBeenCalledTimes(1)

    expect(await screen.findByText('Gate code is on the office sheet.')).toBeInTheDocument()
    expect(screen.getByText('Test Painter (in charge)')).toBeInTheDocument()
    expect(screen.getByText(/Test Paint · White · Eggshell/)).toBeInTheDocument()
    expect(screen.getByText(/Garage – Floor/)).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'North wall' })).toHaveAttribute(
      'src',
      '/api/photos/7/file',
    )
  })

  it('shows crews only their open jobs, without office totals', async () => {
    vi.spyOn(workOrders, 'list').mockResolvedValue([workOrderList[0]])
    renderWithProviders(<WorkOrdersPage />, { user: fieldUser })

    expect(await screen.findByText('WO-41')).toBeInTheDocument()
    expect(screen.getByText('Open jobs assigned to you')).toBeInTheDocument()
    expect(screen.queryByText('Total work orders')).not.toBeInTheDocument()
  })

  it('explains where work orders come from when there are none', async () => {
    vi.spyOn(workOrders, 'list').mockResolvedValue([])
    renderWithProviders(<WorkOrdersPage />, { user: officeUser })
    expect(await screen.findByText(/No work orders yet/)).toBeInTheDocument()
  })
})
