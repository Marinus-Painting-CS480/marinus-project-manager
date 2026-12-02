import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import Field from './Field.jsx'

describe('Field', () => {
  it('links the label to the input so screen readers can read it', () => {
    render(<Field label="Phone" name="phone" type="tel" />)
    const input = screen.getByLabelText('Phone')
    expect(input).toHaveAttribute('name', 'phone')
    expect(input).toHaveAttribute('type', 'tel')
  })

  it('renders a select with its options when as="select"', () => {
    render(
      <Field label="Type" name="type" as="select">
        <option value="interior">Interior</option>
      </Field>,
    )
    expect(screen.getByLabelText('Type').tagName).toBe('SELECT')
    expect(screen.getByRole('option', { name: 'Interior' })).toBeInTheDocument()
  })

  it('uses the accessible tokens: visible focus ring, no hidden outline', () => {
    render(<Field label="Email" name="email" />)
    const input = screen.getByLabelText('Email')
    expect(input).toHaveClass('focus-ring', 'border-line-strong')
    expect(input).not.toHaveClass('outline-none')
  })
})
