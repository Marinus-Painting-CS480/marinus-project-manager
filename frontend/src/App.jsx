import { useTranslation } from 'react-i18next'
import { Navigate, Route, Routes } from 'react-router'

import AppShell from './components/AppShell.jsx'
import RequireAuth from './components/RequireAuth.jsx'
import IntakePage from './pages/IntakePage.jsx'
import LoginPage from './pages/LoginPage.jsx'

// Pages. Everything except /login needs a signed-in person.
export default function App() {
  const { t } = useTranslation()
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/"
        element={
          <RequireAuth>
            <AppShell title={t('pages.intake')}>
              <IntakePage />
            </AppShell>
          </RequireAuth>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
