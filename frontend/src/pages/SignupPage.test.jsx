import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router'
import { describe, expect, it, vi } from 'vitest'

import { auth } from '../api/client.js'
import { fieldUser, renderWithProviders } from '../test/renderWithProviders.jsx'
import SignupPage from './SignupPage.jsx'

function renderSignup(options) {
  return renderWithProviders(
    <Routes>
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/login" element={<p>Sign-in page</p>} />
      <Route path="/" element={<p>Home page</p>} />
    </Routes>,
    { route: '/signup', user: null, ...options },
  )
}

async function fillSignup({ name = 'New Employee', email = 'new@test.local', password, role }) {
  const user = userEvent.setup()
  if (role) await user.selectOptions(screen.getByLabelText('Account type'), role)
  await user.type(screen.getByLabelText('Full name'), name)
  await user.type(screen.getByLabelText('Email'), email)
  await user.type(screen.getByLabelText('Password'), password)
  await user.type(screen.getByLabelText('Confirm password'), password)
  await user.click(screen.getByRole('button', { name: 'Create account' }))
}

describe('SignupPage', () => {
  it('creates an account and continues signed in', async () => {
    vi.spyOn(auth, 'signup').mockResolvedValue(fieldUser)
    renderSignup()

    await fillSignup({ password: 'strong-pass-904!' })

    expect(await screen.findByText('Home page')).toBeInTheDocument()
    expect(auth.signup.mock.calls[0][0]).toEqual({
      name: 'New Employee',
      email: 'new@test.local',
      password: 'strong-pass-904!',
      role: 'employee',
    })
  })

  it('creates a customer account when that account type is selected', async () => {
    vi.spyOn(auth, 'signup').mockResolvedValue({ ...fieldUser, role: 'customer' })
    renderSignup()

    await fillSignup({ password: 'strong-pass-904!', role: 'customer' })

    expect(await screen.findByText('Home page')).toBeInTheDocument()
    expect(auth.signup.mock.calls[0][0].role).toBe('customer')
  })

  it('requires matching passwords before sending the request', async () => {
    const signup = vi.spyOn(auth, 'signup')
    renderSignup()
    const user = userEvent.setup()
    await user.type(screen.getByLabelText('Full name'), 'New Employee')
    await user.type(screen.getByLabelText('Email'), 'new@test.local')
    await user.type(screen.getByLabelText('Password'), 'strong-pass-904!')
    await user.type(screen.getByLabelText('Confirm password'), 'different-pass-904!')
    await user.click(screen.getByRole('button', { name: 'Create account' }))

    expect(await screen.findByText('Passwords do not match.')).toBeInTheDocument()
    expect(signup).not.toHaveBeenCalled()
  })

  it('links existing users to sign in', () => {
    renderSignup()
    expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/login')
  })
})
