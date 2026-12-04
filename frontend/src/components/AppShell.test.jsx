import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { auth } from '../api/client.js'
import { ME_KEY } from '../api/queryClient.js'
import {
  fieldUser,
  officeUser,
  ownerUser,
  renderWithProviders,
} from '../test/renderWithProviders.jsx'
import AppShell from './AppShell.jsx'

describe('AppShell', () => {
  it('shows the brand, the page title and the page content', () => {
    renderWithProviders(
      <AppShell title="Job intake">
        <p>Page content</p>
      </AppShell>,
      { user: officeUser },
    )
    expect(screen.getByText('Marinus Painting')).toBeInTheDocument()
    expect(screen.getByText('Job intake')).toBeInTheDocument()
    expect(screen.getByRole('main')).toHaveTextContent('Page content')
  })

  it('marks the current section in the sidebar, like the dashboard', () => {
    renderWithProviders(<AppShell title="Job intake" active="projects" />, { user: officeUser })
    for (const link of screen.getAllByRole('link', { name: 'Projects' })) {
      expect(link).toHaveAttribute('aria-current', 'page')
    }
    for (const link of screen.getAllByRole('link', { name: 'Dashboard' })) {
      expect(link).not.toHaveAttribute('aria-current')
    }
  })

  it('shows who is signed in and their role', () => {
    renderWithProviders(<AppShell title="Job intake" />, { user: officeUser })
    expect(screen.getByText('Test Estimator')).toBeInTheDocument()
    expect(screen.getByText('Estimator')).toBeInTheDocument()
  })

  it('gives office staff the full menu', () => {
    renderWithProviders(<AppShell title="Job intake" />, { user: officeUser })
    const menu = screen.getByRole('navigation', { name: 'Main' })
    for (const item of ['Dashboard', 'Projects', 'Estimates', 'Work Orders', 'Customers']) {
      expect(menu).toHaveTextContent(item)
    }
  })

  it('shows user management only to owners', () => {
    const { unmount } = renderWithProviders(<AppShell title="Users" />, { user: ownerUser })
    for (const link of screen.getAllByRole('link', { name: 'Users' })) {
      expect(link).toHaveAttribute('href', '/users')
    }
    unmount()

    renderWithProviders(<AppShell title="Job intake" />, { user: officeUser })
    expect(screen.queryByRole('link', { name: 'Users' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Quality tiers' })).not.toBeInTheDocument()
  })

  it('shows estimate-tier setup only to owners', () => {
    const { unmount } = renderWithProviders(<AppShell title="Users" />, { user: ownerUser })
    for (const link of screen.getAllByRole('link', { name: 'Quality tiers' })) {
      expect(link).toHaveAttribute('href', '/settings/quality-tiers')
    }
    unmount()

    renderWithProviders(<AppShell title="Job intake" />, { user: officeUser })
    expect(screen.queryByRole('link', { name: 'Quality tiers' })).not.toBeInTheDocument()
  })

  it('gives painters and subcontractors only their work orders', () => {
    renderWithProviders(<AppShell title="Work orders" active="workOrders" />, { user: fieldUser })
    const menu = screen.getByRole('navigation', { name: 'Main' })
    expect(menu).toHaveTextContent('Work Orders')
    expect(menu).not.toHaveTextContent('Estimates')
    expect(menu).not.toHaveTextContent('Customers')
  })

  it('logs out and forgets the signed-in person', async () => {
    const logout = vi.spyOn(auth, 'logout').mockResolvedValue(null)
    const { queryClient } = renderWithProviders(<AppShell title="Job intake" />, {
      user: officeUser,
    })
    await userEvent.setup().click(screen.getByRole('button', { name: 'Log out' }))
    expect(logout).toHaveBeenCalled()
    await waitFor(() => expect(queryClient.getQueryData(ME_KEY)).toBeNull())
  })

  it("saves a language change to the person's profile", async () => {
    const setLocale = vi.spyOn(auth, 'setLocale').mockResolvedValue({ ...officeUser, locale: 'es' })
    renderWithProviders(<AppShell title="Job intake" />, { user: officeUser })
    await userEvent.setup().click(screen.getByRole('button', { name: 'Español' }))
    expect(setLocale).toHaveBeenCalledWith('es')
    expect(await screen.findByRole('button', { name: 'Cerrar sesión' })).toBeInTheDocument()
  })
})
