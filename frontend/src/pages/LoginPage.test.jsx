import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router'
import { describe, expect, it, vi } from 'vitest'

import { ApiError, auth } from '../api/client.js'
import { officeUser, renderWithProviders } from '../test/renderWithProviders.jsx'
import LoginPage from './LoginPage.jsx'

function renderLogin(options) {
  return renderWithProviders(
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/" element={<p>Home page</p>} />
      <Route path="/work-orders" element={<p>Work orders page</p>} />
    </Routes>,
    { route: '/login', user: null, ...options },
  )
}

async function signIn(email, password) {
  const user = userEvent.setup()
  if (email) await user.type(screen.getByLabelText('Email'), email)
  if (password) await user.type(screen.getByLabelText('Password'), password)
  await user.click(screen.getByRole('button', { name: 'Sign in' }))
}

describe('LoginPage', () => {
  it('asks for email and password without calling the server', async () => {
    const login = vi.spyOn(auth, 'login')
    renderLogin()
    await signIn()
    expect(await screen.findByText('Enter your email.')).toBeInTheDocument()
    expect(screen.getByText('Enter your password.')).toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true')
    expect(login).not.toHaveBeenCalled()
  })

  it('rejects an email without an @', async () => {
    renderLogin()
    await signIn('not-an-email', 'pw-test')
    expect(await screen.findByText(/Enter a valid email/)).toBeInTheDocument()
  })

  it('shows a clear error when the server says the password is wrong (401)', async () => {
    vi.spyOn(auth, 'login').mockRejectedValue(new ApiError(401, 'Invalid email or password.'))
    renderLogin()
    await signIn('estimator@test.local', 'wrong-pw')
    expect(await screen.findByRole('alert')).toHaveTextContent(
      "That email and password don't match. Try again.",
    )
    expect(screen.getByLabelText('Email')).toHaveValue('estimator@test.local')
  })

  it('explains the wait after too many tries (429)', async () => {
    vi.spyOn(auth, 'login').mockRejectedValue(new ApiError(429, 'Too many requests'))
    renderLogin()
    await signIn('estimator@test.local', 'pw-test')
    expect(await screen.findByRole('alert')).toHaveTextContent(/Too many tries/)
  })

  it('signs in with a trimmed email and goes home', async () => {
    const login = vi.spyOn(auth, 'login').mockResolvedValue(officeUser)
    renderLogin()
    await signIn('  estimator@test.local ', 'pw-test')
    expect(await screen.findByText('Home page')).toBeInTheDocument()
    expect(login).toHaveBeenCalledWith('estimator@test.local', 'pw-test')
  })

  it('goes back to the page the person first asked for', async () => {
    vi.spyOn(auth, 'login').mockResolvedValue(officeUser)
    renderWithProviders(
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/work-orders" element={<p>Work orders page</p>} />
      </Routes>,
      { route: { pathname: '/login', state: { from: { pathname: '/work-orders' } } }, user: null },
    )
    await signIn('estimator@test.local', 'pw-test')
    expect(await screen.findByText('Work orders page')).toBeInTheDocument()
  })

  it('skips the form when already signed in', () => {
    renderLogin({ user: officeUser })
    expect(screen.getByText('Home page')).toBeInTheDocument()
  })

  it('switches to Spanish', async () => {
    renderLogin()
    await userEvent.setup().click(screen.getByRole('button', { name: 'Español' }))
    await waitFor(() =>
      expect(screen.getByRole('heading', { name: 'Iniciar sesión' })).toBeInTheDocument(),
    )
    expect(screen.getByLabelText('Contraseña')).toBeInTheDocument()
    expect(document.documentElement.lang).toBe('es')
  })

  it('links people without an account to sign up', () => {
    renderLogin()
    expect(screen.getByRole('link', { name: 'Create an account' })).toHaveAttribute(
      'href',
      '/signup',
    )
  })

  it('uses inputs that phones and password managers understand', () => {
    renderLogin()
    expect(screen.getByLabelText('Email')).toHaveAttribute('autocomplete', 'username')
    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'password')
    expect(screen.getByLabelText('Password')).toHaveAttribute('autocomplete', 'current-password')
    for (const button of screen.getAllByRole('button')) {
      expect(button).toHaveClass('min-h-11', 'focus-ring')
    }
  })
})
