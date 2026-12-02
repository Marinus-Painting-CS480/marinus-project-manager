import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import IntakePage from './IntakePage.jsx'

describe('IntakePage', () => {
  it('starts with one area, one scope item and no Remove button', () => {
    render(<IntakePage />)
    expect(screen.getByLabelText('Area 1')).toBeInTheDocument()
    expect(screen.getAllByRole('group')).toHaveLength(1) // one scope item (fieldset)
    expect(screen.queryByRole('button', { name: 'Remove' })).not.toBeInTheDocument()
  })

  it('uses the backend snake_case field names', () => {
    render(<IntakePage />)
    expect(screen.getByLabelText('Estimate due date')).toHaveAttribute('name', 'estimate_due_date')
    expect(screen.getByLabelText('Site address')).toHaveAttribute('name', 'site_address')
  })

  it('adds a scope item to an area', () => {
    render(<IntakePage />)
    fireEvent.click(screen.getByRole('button', { name: '+ Add scope item' }))
    expect(screen.getByText('Scope item 2')).toBeInTheDocument()
  })

  it('adds an area and can remove it again', () => {
    render(<IntakePage />)
    fireEvent.click(screen.getByRole('button', { name: '+ Add area' }))
    expect(screen.getByLabelText('Area 2')).toBeInTheDocument()

    fireEvent.click(screen.getAllByRole('button', { name: 'Remove' })[1])
    expect(screen.queryByLabelText('Area 2')).not.toBeInTheDocument()
  })

  it('does not reload the page when Save intake is pressed', () => {
    render(<IntakePage />)
    const form = screen.getByRole('button', { name: 'Save intake' }).closest('form')
    const event = new Event('submit', { bubbles: true, cancelable: true })
    form.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(true)
  })

  it('makes every button big enough to tap (44px) with a visible focus ring', () => {
    render(<IntakePage />)
    fireEvent.click(screen.getByRole('button', { name: '+ Add area' })) // shows Remove too
    for (const button of screen.getAllByRole('button')) {
      expect(button).toHaveClass('min-h-11', 'focus-ring')
    }
  })
})
