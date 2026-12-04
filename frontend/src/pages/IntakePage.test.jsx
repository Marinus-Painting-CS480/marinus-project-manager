import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { customers, projects } from '../api/client.js'
import { officeUser, renderWithProviders } from '../test/renderWithProviders.jsx'
import IntakePage from './IntakePage.jsx'

function renderIntake() {
  vi.spyOn(customers, 'search').mockResolvedValue([])
  return renderWithProviders(<IntakePage />, { route: '/projects/new', user: officeUser })
}

describe('Project site intake', () => {
  it('captures the site survey, scope and photo upload sections', async () => {
    renderIntake()

    expect(await screen.findByRole('heading', { name: 'New project intake' })).toBeInTheDocument()
    expect(screen.getByText('Site conditions and planning')).toBeInTheDocument()
    expect(screen.getByText('Rooms and scope of work')).toBeInTheDocument()
    expect(screen.getByLabelText("Customer's required quality and finish")).toBeInTheDocument()
    expect(screen.getByLabelText('Site access and parking')).toBeInTheDocument()
    expect(screen.getByLabelText('Take or choose photos')).toBeInTheDocument()
    expect(screen.getByLabelText('Estimate due date')).toHaveAttribute('name', 'estimate_due_date')
    expect(screen.getByLabelText('Job-site address')).toHaveAttribute('name', 'site_address')
    expect(screen.getByLabelText('Unit')).toHaveAttribute(
      'placeholder',
      'e.g. sq ft, linear ft, doors',
    )
  })

  it('adds and removes rooms and their scope items', async () => {
    const user = userEvent.setup()
    renderIntake()

    await user.click(screen.getByRole('button', { name: 'Add scope item' }))
    expect(screen.getByText('Scope item 2')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Add room or area' }))
    expect(screen.getByText('Area 2')).toBeInTheDocument()
    await user.click(screen.getAllByRole('button', { name: 'Remove' })[0])
    expect(screen.queryByText('Area 2')).not.toBeInTheDocument()
    expect(screen.getByText('Area 1')).toBeInTheDocument()
  })

  it('saves the customer, site survey and nested scope to the project API', async () => {
    const user = userEvent.setup()
    const created = {
      id: 12,
      title: 'Kitchen repaint',
      status: 'draft',
      customer: { id: 7, name: 'New Customer', email: '', phone: '' },
      photos: [],
      areas: [],
    }
    vi.spyOn(projects, 'create').mockResolvedValue(created)
    renderIntake()

    await user.type(screen.getByLabelText('Customer name'), 'New Customer')
    await user.type(screen.getByLabelText('Project name'), 'Kitchen repaint')
    await user.type(screen.getByLabelText('Job-site address'), '10 Sample Road')
    await user.type(screen.getByLabelText('On-site contact'), 'Casey')
    await user.selectOptions(screen.getByLabelText('Occupancy'), 'occupied')
    await user.type(
      screen.getByLabelText("Customer's required quality and finish"),
      'Smooth, washable finish',
    )
    await user.type(screen.getByLabelText('Room, elevation, or component'), 'Kitchen')
    await user.type(screen.getByLabelText('Work to perform'), 'Walls')

    await user.click(screen.getByRole('button', { name: 'Save draft' }))

    await waitFor(() => expect(projects.create).toHaveBeenCalledOnce())
    const payload = projects.create.mock.calls[0][0]
    expect(payload.customer).toEqual({ name: 'New Customer', email: '', phone: '' })
    expect(payload.site_contact_name).toBe('Casey')
    expect(payload.occupancy_status).toBe('occupied')
    expect(payload.quality_requirements).toBe('Smooth, washable finish')
    expect(payload.areas[0].scope_items[0].description).toBe('Walls')
    expect(payload).not.toHaveProperty('status')
  })
})
