// Wraps every page that needs a signed-in person. Not signed in → login page, and after signing in
// they come back to the page they asked for. This only shapes the screens; the server still refuses
// protected requests on its own.
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Navigate, useLocation } from 'react-router'

import { useCurrentUser } from '../api/useAuth.js'

export default function RequireAuth({ children }) {
  const { t, i18n } = useTranslation()
  const location = useLocation()
  const { data: user, isPending, isError } = useCurrentUser()

  // The profile's language wins once someone is signed in.
  useEffect(() => {
    if (user?.locale && user.locale !== i18n.resolvedLanguage) i18n.changeLanguage(user.locale)
  }, [user?.locale, i18n])

  if (isPending) {
    return (
      <p role="status" className="p-8 text-sm text-muted">
        {t('common.loading')}
      </p>
    )
  }
  if (isError) {
    return (
      <p role="alert" className="p-8 text-sm text-danger">
        {t('common.serverDown')}
      </p>
    )
  }
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />
  return children
}
