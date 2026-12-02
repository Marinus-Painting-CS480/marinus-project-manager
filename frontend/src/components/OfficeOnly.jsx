// Pages for owners and estimators only (projects, estimates). Painters and subcontractors get a
// clear message instead of a page full of "not allowed" errors. The server enforces this too.
import { useTranslation } from 'react-i18next'

import { isOffice, useCurrentUser } from '../api/useAuth.js'

export default function OfficeOnly({ children }) {
  const { t } = useTranslation()
  const { data: user } = useCurrentUser()
  if (isOffice(user)) return children
  return (
    <p role="alert" className="border-l-2 border-danger pl-3 text-sm text-danger">
      {t('common.officeOnly')}
    </p>
  )
}
