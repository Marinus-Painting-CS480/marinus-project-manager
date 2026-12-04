import { lazy, Suspense } from 'react'
import { useTranslation } from 'react-i18next'
import { Navigate, Route, Routes } from 'react-router'

import { isCustomer, isOffice, useCurrentUser } from './api/useAuth.js'
import RequireAuth from './components/RequireAuth.jsx'

const CustomersPage = lazy(() => import('./pages/CustomersPage.jsx'))
const CustomerEstimatePage = lazy(() => import('./pages/CustomerEstimatePage.jsx'))
const CustomerPortalPage = lazy(() => import('./pages/CustomerPortalPage.jsx'))
const DashboardPage = lazy(() => import('./pages/DashboardPage.jsx'))
const EstimatePage = lazy(() => import('./pages/EstimatePage.jsx'))
const EstimatesPage = lazy(() => import('./pages/EstimatesPage.jsx'))
const IntakePage = lazy(() => import('./pages/IntakePage.jsx'))
const LoginPage = lazy(() => import('./pages/LoginPage.jsx'))
const ProjectDetailPage = lazy(() => import('./pages/ProjectDetailPage.jsx'))
const ProjectsPage = lazy(() => import('./pages/ProjectsPage.jsx'))
const PublicProposalPage = lazy(() => import('./pages/PublicProposalPage.jsx'))
const PublicWorkOrderPage = lazy(() => import('./pages/PublicWorkOrderPage.jsx'))
const QualityTiersPage = lazy(() => import('./pages/QualityTiersPage.jsx'))
const SignupPage = lazy(() => import('./pages/SignupPage.jsx'))
const UsersPage = lazy(() => import('./pages/UsersPage.jsx'))
const WorkOrderDetailPage = lazy(() => import('./pages/WorkOrderDetailPage.jsx'))
const WorkOrdersPage = lazy(() => import('./pages/WorkOrdersPage.jsx'))

function HomePage() {
  const { data: user } = useCurrentUser()
  const destination = isCustomer(user)
    ? '/customer/portal'
    : isOffice(user)
      ? '/dashboard'
      : '/work-orders'
  return <Navigate to={destination} replace />
}

function OfficeOnly({ children }) {
  const { data: user } = useCurrentUser()
  if (!isOffice(user)) return <Navigate to="/work-orders" replace />
  return children
}

function OfficePage({ children }) {
  return (
    <RequireAuth>
      <OfficeOnly>{children}</OfficeOnly>
    </RequireAuth>
  )
}

function PrivatePage({ children }) {
  return <RequireAuth>{children}</RequireAuth>
}

function CustomerOnly({ children }) {
  const { data: user } = useCurrentUser()
  if (!isCustomer(user)) return <Navigate to="/" replace />
  return children
}

function CustomerPage({ children }) {
  return (
    <RequireAuth>
      <CustomerOnly>{children}</CustomerOnly>
    </RequireAuth>
  )
}

export default function App() {
  const { t } = useTranslation()
  return (
    <Suspense
      fallback={
        <p role="status" className="p-8 text-sm text-muted">
          {t('common.loading')}
        </p>
      }
    >
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/p/:token" element={<PublicProposalPage />} />
        <Route path="/w/:token" element={<PublicWorkOrderPage />} />
        <Route path="/" element={<PrivatePage><HomePage /></PrivatePage>} />
        <Route path="/dashboard" element={<OfficePage><DashboardPage /></OfficePage>} />
        <Route path="/projects" element={<OfficePage><ProjectsPage /></OfficePage>} />
        <Route path="/projects/new" element={<OfficePage><IntakePage /></OfficePage>} />
        <Route
          path="/projects/:projectId/edit"
          element={<OfficePage><IntakePage /></OfficePage>}
        />
        <Route
          path="/projects/:projectId/estimate"
          element={<OfficePage><EstimatePage /></OfficePage>}
        />
        <Route
          path="/projects/:projectId"
          element={<OfficePage><ProjectDetailPage /></OfficePage>}
        />
        <Route path="/estimates" element={<OfficePage><EstimatesPage /></OfficePage>} />
        <Route path="/customers" element={<OfficePage><CustomersPage /></OfficePage>} />
        <Route
          path="/customer/portal/proposals/:proposalId"
          element={<CustomerPage><CustomerEstimatePage /></CustomerPage>}
        />
        <Route
          path="/customer/portal"
          element={<CustomerPage><CustomerPortalPage /></CustomerPage>}
        />
        <Route
          path="/settings/quality-tiers"
          element={<PrivatePage><QualityTiersPage /></PrivatePage>}
        />
        <Route
          path="/work-orders/:workOrderId"
          element={<PrivatePage><WorkOrderDetailPage /></PrivatePage>}
        />
        <Route path="/work-orders" element={<PrivatePage><WorkOrdersPage /></PrivatePage>} />
        <Route path="/users" element={<PrivatePage><UsersPage /></PrivatePage>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  )
}
