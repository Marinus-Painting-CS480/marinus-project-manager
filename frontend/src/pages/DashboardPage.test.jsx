import { screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { ApiError, projects, workOrders } from '../api/client.js'
import { fieldUser, officeUser, renderWithProviders } from '../test/renderWithProviders.jsx'
import DashboardPage from './DashboardPage.jsx'

const summary = {
  draft: 2,
  waiting_for_estimate: 3,
  estimating: 1,
  proposal_sent: 4,
  approved: 2,
  cancelled: 5,
}

const recent = [
  {
    id: 7,
    title: 'Test Residence',
    customer_name: 'Test Customer',
    site_address: '1 Example St',
    project_type: 'interior',
    status: 'proposal_sent',
    estimate_due_date: null,
    is_overdue: false,
    created_at: '2026-12-01T10:00:00Z',
  },
  {
    id: 6,
    title: 'Sample Office',
    customer_name: 'Sample Co',
    site_address: '',
    project_type: 'both',
    status: 'waiting_for_estimate',
    estimate_due_date: '2026-11-20',
    is_overdue: true,
    created_at: '2026-11-15T10:00:00Z',
  },
]

const openAndClosedWorkOrders = [
  { id: 1, status: 'scheduled' },
  { id: 2, status: 'in_progress' },
  { id: 3, status: 'completed' },
]

function mockServer() {
  return {
    summary: vi.spyOn(projects, 'summary').mockResolvedValue(summary),
    list: vi.spyOn(projects, 'list').mockResolvedValue(recent),
    workOrders: vi.spyOn(workOrders, 'list').mockResolvedValue(openAndClosedWorkOrders),
  }
}

const card = (label) => screen.getByText(label).closest('div')

describe('DashboardPage', () => {
  it('greets the signed-in person', () => {
    mockServer()
    renderWithProviders(<DashboardPage />, { user: officeUser })
    expect(screen.getByText('Welcome back, Test Estimator')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Project overview' })).toBeInTheDocument()
  })

  it('shows live counts to office staff (drafts and cancelled are not active)', async () => {
    mockServer()
    renderWithProviders(<DashboardPage />, { user: officeUser })
    expect(await within(card('Active projects')).findByText('10')).toBeInTheDocument()
    expect(within(card('Pending estimates')).getByText('4')).toBeInTheDocument()
    expect(await within(card('Work orders')).findByText('2')).toBeInTheDocument() // completed left out
  })

  it('lists recent projects with their type, address and status', async () => {
    mockServer()
    renderWithProviders(<DashboardPage />, { user: officeUser })
    const list = await screen.findByRole('list')
    expect(within(list).getAllByRole('listitem')).toHaveLength(2)
    expect(within(list).getByText('Test Residence')).toBeInTheDocument()
    expect(within(list).getByText('Interior · 1 Example St')).toBeInTheDocument()
    expect(within(list).getByText('Proposal sent')).toBeInTheDocument()
    expect(within(list).getByText('Interior and exterior')).toBeInTheDocument() // no address
    expect(within(list).getByText('Estimate overdue')).toBeInTheDocument()
  })

  it('links New project to the intake form', () => {
    mockServer()
    renderWithProviders(<DashboardPage />, { user: officeUser })
    expect(screen.getByRole('link', { name: '+ New project' })).toHaveAttribute(
      'href',
      '/projects/new',
    )
  })

  it('says so when there are no projects yet', async () => {
    mockServer().list.mockResolvedValue([])
    renderWithProviders(<DashboardPage />, { user: officeUser })
    expect(await screen.findByText(/No projects yet/)).toBeInTheDocument()
  })

  it('shows a message instead of wrong numbers when loading fails', async () => {
    mockServer().summary.mockRejectedValue(new ApiError(500, 'Server error'))
    renderWithProviders(<DashboardPage />, { user: officeUser })
    expect(await screen.findByText(/Some numbers couldn't load/)).toBeInTheDocument()
  })

  it('shows painters only their own work orders and never asks for project numbers', async () => {
    const server = mockServer()
    renderWithProviders(<DashboardPage />, { user: fieldUser })
    expect(await within(card('Work orders')).findByText('2')).toBeInTheDocument()
    expect(screen.getByText('Open jobs assigned to you')).toBeInTheDocument()
    expect(screen.queryByText('Active projects')).not.toBeInTheDocument()
    expect(screen.queryByText('Recent projects')).not.toBeInTheDocument()
    expect(server.summary).not.toHaveBeenCalled()
    expect(server.list).not.toHaveBeenCalled()
  })
})
