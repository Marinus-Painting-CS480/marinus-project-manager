import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'

import { useProjectSummary, useProjects } from '../api/useProjects.js'
import AppShell from '../components/AppShell.jsx'

const STATUSES = [
  'draft',
  'waiting_for_estimate',
  'estimating',
  'proposal_sent',
  'approved',
  'cancelled',
]

export default function DashboardPage() {
  const { t, i18n } = useTranslation()
  const summary = useProjectSummary()
  const recent = useProjects({ ordering: 'newest' })

  return (
    <AppShell title={t('pages.dashboard')} active="dashboard">
      <div className="space-y-8">
        <header className="flex flex-col gap-5 rounded-2xl border border-line bg-white p-6 shadow-sm sm:flex-row sm:items-end sm:justify-between sm:p-8">
          <div>
            <h1 className="text-2xl font-semibold">{t('dashboard.welcome')}</h1>
            <p className="mt-2 text-sm text-muted">{t('dashboard.subtitle')}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/projects/new"
              className="focus-ring inline-flex min-h-11 items-center justify-center rounded-xl bg-accent px-5 py-3 text-sm font-medium text-white hover:bg-accent-dark"
            >
              {t('dashboard.newProject')}
            </Link>
            <Link
              to="/estimates"
              className="focus-ring inline-flex min-h-11 items-center justify-center rounded-xl border border-line-strong px-5 py-3 text-sm font-medium hover:bg-surface"
            >
              {t('dashboard.openQueue')}
            </Link>
          </div>
        </header>

        {(summary.isError || recent.isError) && (
          <p
            role="alert"
            className="rounded-xl border border-danger bg-white p-4 text-sm text-danger"
          >
            {t('dashboard.loadError')}
          </p>
        )}

        <section
          aria-label={t('dashboard.statusCounts')}
          className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
        >
          {STATUSES.map((status) => (
            <Link
              key={status}
              to={`/projects?status=${status}`}
              className="focus-ring rounded-2xl border border-line bg-white p-5 shadow-sm transition hover:border-line-strong"
            >
              <p className="text-sm text-muted">{t(`dashboard.counts.${status}`)}</p>
              <p className="mt-2 text-3xl font-semibold tabular-nums">
                {summary.data?.[status] ?? (summary.isPending ? '—' : 0)}
              </p>
            </Link>
          ))}
        </section>

        <section className="rounded-2xl border border-line bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
            <h2 className="text-lg font-semibold">{t('dashboard.recentProjects')}</h2>
            <Link to="/projects" className="text-sm font-medium underline underline-offset-4">
              {t('dashboard.viewProjects')}
            </Link>
          </div>
          {recent.isPending ? (
            <p role="status" className="p-6 text-sm text-muted">
              {t('common.loading')}
            </p>
          ) : recent.data?.length ? (
            <ul className="divide-y divide-line">
              {recent.data.slice(0, 6).map((project) => (
                <li key={project.id}>
                  <Link
                    to={`/projects/${project.id}`}
                    className="focus-ring flex flex-col gap-2 p-5 hover:bg-surface sm:flex-row sm:items-center sm:justify-between sm:px-6"
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{project.title}</span>
                      <span className="mt-1 block text-sm text-muted">
                        {project.customer_name} · {project.site_address}
                      </span>
                    </span>
                    <span className="flex items-center gap-3 text-sm">
                      <span className="text-muted">
                        {project.estimate_due_date
                          ? new Intl.DateTimeFormat(i18n.language, {
                              dateStyle: 'medium',
                              timeZone: 'UTC',
                            }).format(new Date(`${project.estimate_due_date}T00:00:00Z`))
                          : t('projects.noDueDate')}
                      </span>
                      <span className="rounded-full border border-line px-3 py-1 text-xs">
                        {t(`projects.status.${project.status}`)}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="p-6">
              <p className="text-sm text-muted">{t('dashboard.noProjects')}</p>
              <Link
                to="/projects/new"
                className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-accent px-5 py-3 text-sm font-medium text-white hover:bg-accent-dark focus-ring"
              >
                {t('dashboard.newProject')}
              </Link>
            </div>
          )}
        </section>
      </div>
    </AppShell>
  )
}
