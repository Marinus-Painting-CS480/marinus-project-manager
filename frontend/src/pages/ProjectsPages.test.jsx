// Projects list, estimate queue and estimate detail (office pages).
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router'
import { describe, expect, it, vi } from 'vitest'

import { ApiError, estimates, projects } from '../api/client.js'
import { estimate, projectDetail, projectList, projectSummary } from '../test/fixtures.js'
import { officeUser, renderWithProviders } from '../test/renderWithProviders.jsx'
import EstimatePage from './EstimatePage.jsx'
import EstimatesPage from './EstimatesPage.jsx'
import ProjectsPage from './ProjectsPage.jsx'

const card = (label) => screen.getByText(label).closest('div')

describe('ProjectsPage', () => {
  it('shows the counts and every project', async () => {
    vi.spyOn(projects, 'summary').mockResolvedValue(projectSummary)
    vi.spyOn(projects, 'list').mockResolvedValue(projectList)
    renderWithProviders(<ProjectsPage />, { user: officeUser })

    expect(await within(card('Total projects')).findByText('7')).toBeInTheDocument()
    expect(within(card('Active projects')).getByText('5')).toBeInTheDocument()
    expect(within(card('Pending estimates')).getByText('1')).toBeInTheDocument()

    const rows = within(screen.getByRole('table')).getAllByRole('row')
    expect(rows).toHaveLength(4) // header + 3 projects
    expect(within(rows[1]).getByText('Test Residence')).toBeInTheDocument()
    expect(within(rows[1]).getByText('Estimating')).toBeInTheDocument()
  })

  it('links each submitted project to its estimate, but not drafts', async () => {
    vi.spyOn(projects, 'summary').mockResolvedValue(projectSummary)
    vi.spyOn(projects, 'list').mockResolvedValue(projectList)
    renderWithProviders(<ProjectsPage />, { user: officeUser })

    const links = await screen.findAllByRole('link', { name: 'Open estimate' })
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/projects/3/estimate',
      '/projects/2/estimate',
    ])
    expect(screen.getByRole('link', { name: '+ New project' })).toHaveAttribute(
      'href',
      '/projects/new',
    )
  })
})

describe('EstimatesPage', () => {
  it('lists only projects that need estimating work, with overdue ones flagged', async () => {
    vi.spyOn(projects, 'list').mockResolvedValue(projectList)
    renderWithProviders(<EstimatesPage />, { user: officeUser })

    expect(await screen.findByText('Sample Office')).toBeInTheDocument()
    expect(screen.getByText('Test Residence')).toBeInTheDocument()
    expect(screen.queryByText('Draft Cottage')).not.toBeInTheDocument()
    expect(screen.getByText('Estimate overdue')).toBeInTheDocument()
    expect(projects.list).toHaveBeenCalledWith({ ordering: 'due_date' })
  })

  it('says so when the queue is empty', async () => {
    vi.spyOn(projects, 'list').mockResolvedValue([projectList[2]])
    renderWithProviders(<EstimatesPage />, { user: officeUser })
    expect(await screen.findByText('Nothing to estimate right now.')).toBeInTheDocument()
  })
})

function renderEstimate() {
  return renderWithProviders(
    <Routes>
      <Route path="/projects/:projectId/estimate" element={<EstimatePage />} />
    </Routes>,
    { route: '/projects/3/estimate', user: officeUser },
  )
}

describe('EstimatePage', () => {
  it('shows the lines, the server totals and the proposals sent', async () => {
    vi.spyOn(projects, 'get').mockResolvedValue(projectDetail)
    vi.spyOn(estimates, 'start').mockResolvedValue(estimate)
    renderEstimate()

    expect(await screen.findByText('Walls and ceiling')).toBeInTheDocument()
    expect(screen.getByText('Optional')).toBeInTheDocument()
    expect(screen.getByText('Premium')).toBeInTheDocument()
    expect(screen.getByText('Contract total').nextSibling).toHaveTextContent('$850.00')
    expect(screen.getByText('Optional items').nextSibling).toHaveTextContent('$240.00')
    expect(screen.getByText('Version 1')).toBeInTheDocument()
    expect(screen.getByText('Sent')).toBeInTheDocument()
    expect(projects.get).toHaveBeenCalledWith(3)
  })

  it('does not create an estimate just by opening the page', async () => {
    vi.spyOn(projects, 'get').mockResolvedValue({ ...projectDetail, has_estimate: false })
    const start = vi.spyOn(estimates, 'start').mockResolvedValue(estimate)
    renderEstimate()

    expect(await screen.findByText('No estimate yet')).toBeInTheDocument()
    expect(start).not.toHaveBeenCalled()

    await userEvent.setup().click(screen.getByRole('button', { name: 'Start estimate' }))
    expect(start).toHaveBeenCalledWith(3)
    expect(await screen.findByText('Walls and ceiling')).toBeInTheDocument()
  })

  it('tells you to submit a draft first instead of offering to start', async () => {
    vi.spyOn(projects, 'get').mockResolvedValue({
      ...projectDetail,
      status: 'draft',
      has_estimate: false,
    })
    renderEstimate()
    expect(await screen.findByText(/still a draft/)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Start estimate' })).not.toBeInTheDocument()
  })

  it('shows an error when the project cannot load', async () => {
    vi.spyOn(projects, 'get').mockRejectedValue(new ApiError(404, 'Not found'))
    renderEstimate()
    expect(await screen.findByRole('alert')).toHaveTextContent(/couldn't load/)
  })
})
