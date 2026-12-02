import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import Logo from './Logo.jsx'

describe('Logo', () => {
  it('is hidden from screen readers when it is decorative', () => {
    const { container } = render(<Logo />)
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })

  it('has an accessible name when given a title', () => {
    render(<Logo title="Marinus Painting" />)
    expect(screen.getByRole('img', { name: 'Marinus Painting' })).toBeInTheDocument()
  })
})
