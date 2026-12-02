import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import AppShell from './AppShell.jsx'

describe('AppShell', () => {
  it('shows the brand, the page title and the page content', () => {
    render(
      <AppShell title="Job intake">
        <p>Page content</p>
      </AppShell>,
    )
    expect(screen.getByText('Marinus Painting')).toBeInTheDocument()
    expect(screen.getByText('Job intake')).toBeInTheDocument()
    expect(screen.getByRole('main')).toHaveTextContent('Page content')
  })

  it('marks the current section in the sidebar, like the dashboard', () => {
    render(<AppShell title="Job intake" active="Projects" />)
    expect(screen.getByText('Projects')).toHaveAttribute('aria-current', 'page')
    expect(screen.getByText('Dashboard')).not.toHaveAttribute('aria-current')
  })
})
