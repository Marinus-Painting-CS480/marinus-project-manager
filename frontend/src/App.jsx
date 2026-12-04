import { useTranslation } from 'react-i18next'
import { Navigate, Route, Routes } from 'react-router'

import AppShell from './components/AppShell.jsx'
import OfficeOnly from './components/OfficeOnly.jsx'
import RequireAuth from './components/RequireAuth.jsx'
import CustomersPage from './pages/CustomersPage.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import EstimatePage from './pages/EstimatePage.jsx'
import EstimatesPage from './pages/EstimatesPage.jsx'
import IntakePage from './pages/IntakePage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import ProjectsPage from './pages/ProjectsPage.jsx'
import ProposalPage from './pages/ProposalPage.jsx'
import WorkOrdersPage from './pages/WorkOrdersPage.jsx'

// A signed-in page inside the app frame. `office` limits it to owners and estimators.
function Page({ title, active, office = false, children }) {
  return (
    <RequireAuth>
      <AppShell title={title} active={active}>
        {office ? <OfficeOnly>{children}</OfficeOnly> : children}
      </AppShell>
    </RequireAuth>
  )
}

// Every page except /login and the customer's proposal link needs a signed-in person.
export default function App() {
  const { t } = useTranslation()
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/p/:token" element={<ProposalPage />} />
      <Route
        path="/"
        element={
          <Page title={t('pages.dashboard')} active="dashboard">
            <DashboardPage />
          </Page>
        }
      />
      <Route
        path="/projects"
        element={
          <Page title={t('pages.projects')} active="projects" office>
            <ProjectsPage />
          </Page>
        }
      />
      <Route
        path="/projects/new"
        element={
          <Page title={t('pages.intake')} active="projects" office>
            <IntakePage />
          </Page>
        }
      />
      <Route
        path="/projects/:projectId/estimate"
        element={
          <Page title={t('pages.estimate')} active="estimates" office>
            <EstimatePage />
          </Page>
        }
      />
      <Route
        path="/estimates"
        element={
          <Page title={t('pages.estimates')} active="estimates" office>
            <EstimatesPage />
          </Page>
        }
      />
      <Route
        path="/work-orders"
        element={
          <Page title={t('pages.workOrders')} active="workOrders">
            <WorkOrdersPage />
          </Page>
        }
      />
      <Route
        path="/customers"
        element={
          <Page title={t('pages.customers')} active="customers" office>
            <CustomersPage />
          </Page>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
