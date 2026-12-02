import { screen } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { describe, expect, it, vi } from 'vitest'

import { ApiError, auth } from '../api/client.js'
import i18n from '../i18n.js'
import { officeUser, renderWithProviders } from '../test/renderWithProviders.jsx'
import RequireAuth from './RequireAuth.jsx'

function renderProtected() {
  return renderWithProviders(
    <Routes>
      <Route path="/login" element={<p>Login page</p>} />
      <Route
        path="/"
        element={
          <RequireAuth>
            <p>Secret page</p>
          </RequireAuth>
        }
      />
    </Routes>,
  )
}

describe('RequireAuth', () => {
  it('sends someone who is not signed in to the login page', async () => {
    vi.spyOn(auth, 'me').mockRejectedValue(new ApiError(401, 'Unauthorized'))
    renderProtected()
    expect(await screen.findByText('Login page')).toBeInTheDocument()
    expect(screen.queryByText('Secret page')).not.toBeInTheDocument()
  })

  it('shows the page to a signed-in person', async () => {
    vi.spyOn(auth, 'me').mockResolvedValue(officeUser)
    renderProtected()
    expect(await screen.findByText('Secret page')).toBeInTheDocument()
  })

  it("switches to the person's saved language", async () => {
    vi.spyOn(auth, 'me').mockResolvedValue({ ...officeUser, locale: 'es' })
    renderProtected()
    await screen.findByText('Secret page')
    expect(i18n.resolvedLanguage).toBe('es')
  })

  it('says so when the server cannot be reached, instead of a blank page', async () => {
    vi.spyOn(auth, 'me').mockRejectedValue(new TypeError('Failed to fetch'))
    renderProtected()
    expect(await screen.findByRole('alert')).toHaveTextContent(/Can't reach the server/)
  })
})
