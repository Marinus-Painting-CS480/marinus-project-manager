// Project list and estimate queue (office pages).
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { projects } from '../api/client.js'
import { projectList } from '../test/fixtures.js'
import { officeUser, renderWithProviders } from '../test/renderWithProviders.jsx'
import EstimatesPage from './EstimatesPage.jsx'
import ProjectsPage from './ProjectsPage.jsx'

describe('ProjectsPage', () => {
  it('shows projects with their detail links and new-project action', async () => {
    vi.spyOn(projects, 'list').mockResolvedValue(projectList)
    renderWithProviders(<ProjectsPage />, { user: officeUser })

    expect(await screen.findByRole('link', { name: 'Test Residence' })).toHaveAttribute(
      'href',
      '/projects/3',
    )
    expect(screen.getByRole('link', { name: 'Sample Office' })).toHaveAttribute(
      'href',
      '/projects/2',
    )
    expect(screen.getByText('Overdue')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'New project' })).toHaveAttribute(
      'href',
      '/projects/new',
    )
    expect(projects.list).toHaveBeenCalledWith({ ordering: 'newest' })
  })

  it('filters projects by status through the list request', async () => {
    const user = userEvent.setup()
    vi.spyOn(projects, 'list').mockResolvedValue(projectList)
    renderWithProviders(<ProjectsPage />, { user: officeUser })

    await user.selectOptions(await screen.findByLabelText('Filter by status'), 'estimating')

    await waitFor(() =>
      expect(projects.list).toHaveBeenLastCalledWith({
        ordering: 'newest',
        status: 'estimating',
      }),
    )
  })
})

describe('EstimatesPage', () => {
  it('shows the estimate queue and links to review sent proposals', async () => {
    vi.spyOn(projects, 'list').mockResolvedValue([
      ...projectList,
      {
        ...projectList[0],
        id: 4,
        title: 'Sent Proposal',
        status: 'proposal_sent',
      },
    ])
    renderWithProviders(<EstimatesPage />, { user: officeUser })

    expect(await screen.findByText('Sample Office')).toBeInTheDocument()
    expect(screen.getByText('Test Residence')).toBeInTheDocument()
    expect(screen.queryByText('Draft Cottage')).not.toBeInTheDocument()
    expect(
      screen
        .getAllByRole('link', { name: 'Prepare estimate' })
        .map((link) => link.getAttribute('href')),
    ).toEqual(['/projects/3/estimate', '/projects/2/estimate'])
    expect(screen.getByRole('link', { name: 'Review sent proposal' })).toHaveAttribute(
      'href',
      '/projects/4/estimate',
    )
    expect(projects.list).toHaveBeenCalledWith({ ordering: 'due_date' })
  })

  it('says so when the queue is empty', async () => {
    vi.spyOn(projects, 'list').mockResolvedValue([projectList[2]])
    renderWithProviders(<EstimatesPage />, { user: officeUser })
    expect(await screen.findByText('No projects are waiting for an estimate.')).toBeInTheDocument()
  })
})
