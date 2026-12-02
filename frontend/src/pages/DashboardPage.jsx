// SCRUM-33: the React version of the dashboard mockup (index.html at the repo root), with live
// numbers from the API instead of sample ones.
// Office staff: active projects, proposals waiting on customers, open work orders, recent projects.
// Painters and subcontractors: only their own open work orders (the server limits the list).
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'

import { isOffice, useCurrentUser } from '../api/useAuth.js'
import { useOpenWorkOrderCount, useProjectSummary, useRecentProjects } from '../api/useDashboard.js'
import StatCard from '../components/StatCard.jsx'

function RecentProjects() {
  const { t } = useTranslation()
  const { data: projects, isPending, isError } = useRecentProjects()

  return (
    <section
      aria-labelledby="recent-projects"
      className="flex flex-col gap-6 border border-line bg-white p-6 sm:p-10"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="recent-projects" className="text-xs font-semibold tracking-heading uppercase">
            {t('dashboard.recent.title')}
          </h2>
          <p className="mt-2 text-sm text-muted">{t('dashboard.recent.subtitle')}</p>
        </div>
        <Link
          to="/projects/new"
          className="focus-ring inline-flex min-h-11 items-center bg-accent px-5 text-xs font-medium tracking-heading text-white uppercase transition-colors hover:bg-accent-dark"
        >
          {t('dashboard.newProject')}
        </Link>
      </div>

      {isPending && (
        <p role="status" className="text-sm text-muted">
          {t('common.loading')}
        </p>
      )}
      {isError && (
        <p role="alert" className="text-sm text-danger">
          {t('dashboard.loadError')}
        </p>
      )}
      {projects?.length === 0 && (
        <p className="text-sm text-muted">{t('dashboard.recent.empty')}</p>
      )}

      {projects?.length > 0 && (
        <ul className="divide-y divide-line border-t border-line">
          {projects.map((project) => (
            <li key={project.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
              <div className="min-w-0">
                <p className="font-medium">{project.title}</p>
                <p className="text-sm text-muted">
                  {t(`projectType.${project.project_type}`)}
                  {project.site_address && ` · ${project.site_address}`}
                </p>
              </div>
              <div className="flex items-center gap-3">
                {project.is_overdue && (
                  <span className="text-xs font-medium tracking-label text-warning uppercase">
                    {t('dashboard.recent.overdue')}
                  </span>
                )}
                <span className="border border-line-strong px-2.5 py-1 text-xs font-medium tracking-label uppercase">
                  {t(`projectStatus.${project.status}`)}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default function DashboardPage() {
  const { t } = useTranslation()
  const { data: user } = useCurrentUser()
  const office = isOffice(user)
  const summary = useProjectSummary({ enabled: office })
  const workOrders = useOpenWorkOrderCount()

  return (
    <div className="flex flex-col gap-8">
      <header>
        <p className="text-sm text-muted">
          {t('dashboard.welcome', { name: user?.name || user?.email })}
        </p>
        <h1 className="mt-1 text-3xl font-light tracking-tight">{t('dashboard.overview')}</h1>
        <p className="mt-2 text-sm text-muted">
          {office ? t('dashboard.intro') : t('dashboard.introField')}
        </p>
      </header>

      {(summary.isError || workOrders.isError) && (
        <p role="alert" className="border-l-2 border-danger pl-3 text-sm text-danger">
          {t('dashboard.loadError')}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {office && (
          <>
            <StatCard
              label={t('dashboard.cards.active')}
              value={summary.data?.active}
              note={t('dashboard.cards.activeNote')}
              loading={summary.isPending}
            />
            <StatCard
              label={t('dashboard.cards.awaitingCustomer')}
              value={summary.data?.awaitingCustomer}
              note={t('dashboard.cards.awaitingCustomerNote')}
              loading={summary.isPending}
            />
          </>
        )}
        <StatCard
          label={t('dashboard.cards.workOrders')}
          value={workOrders.data}
          note={
            office ? t('dashboard.cards.workOrdersNote') : t('dashboard.cards.myWorkOrdersNote')
          }
          loading={workOrders.isPending}
        />
      </div>

      {office && <RecentProjects />}
    </div>
  )
}
