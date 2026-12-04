import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'

import { useProjects } from '../api/useProjects.js'
import AppShell from '../components/AppShell.jsx'

const QUEUE_STATUSES = new Set(['waiting_for_estimate', 'estimating', 'proposal_sent'])

export default function EstimatesPage() {
  const { t, i18n } = useTranslation()
  const query = useProjects({ ordering: 'due_date' })
  const projects = query.data?.filter((project) => QUEUE_STATUSES.has(project.status)) ?? []

  return (
    <AppShell title={t('pages.estimates')} active="estimates">
      <div className="space-y-6">
        <header>
          <h1 className="text-2xl font-semibold">{t('estimates.title')}</h1>
          <p className="mt-2 text-sm text-muted">{t('estimates.subtitle')}</p>
        </header>

        {query.isPending && (
          <p
            role="status"
            className="rounded-2xl border border-line bg-white p-5 text-sm text-muted"
          >
            {t('estimates.loading')}
          </p>
        )}
        {query.isError && (
          <p
            role="alert"
            className="rounded-xl border border-danger bg-white p-4 text-sm text-danger"
          >
            {t('estimates.loadError')}
          </p>
        )}
        {query.data && projects.length === 0 && (
          <p className="rounded-2xl border border-line bg-white p-6 text-sm text-muted">
            {t('estimates.empty')}
          </p>
        )}
        {projects.length > 0 && (
          <div className="overflow-x-auto rounded-2xl border border-line bg-white shadow-sm">
            <table className="w-full min-w-max text-left text-sm">
              <thead className="border-b border-line bg-surface text-xs tracking-label text-muted uppercase">
                <tr>
                  {['project', 'customer', 'due', 'status', 'action'].map((column) => (
                    <th key={column} scope="col" className="px-4 py-3 font-medium">
                      {t(`estimates.${column}`)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {projects.map((project) => (
                  <tr key={project.id} className="border-b border-line last:border-0">
                    <td className="px-4 py-4">
                      <Link
                        to={`/projects/${project.id}`}
                        className="font-medium underline-offset-4 hover:underline"
                      >
                        {project.title}
                      </Link>
                      <span className="mt-1 block text-xs text-muted">{project.site_address}</span>
                    </td>
                    <td className="px-4 py-4">{project.customer_name}</td>
                    <td className="px-4 py-4">
                      {project.estimate_due_date
                        ? new Intl.DateTimeFormat(i18n.language, {
                            dateStyle: 'medium',
                            timeZone: 'UTC',
                          }).format(new Date(`${project.estimate_due_date}T00:00:00Z`))
                        : t('projects.noDueDate')}
                      {project.is_overdue && (
                        <span className="ml-2 rounded-full bg-red-50 px-2 py-1 text-xs text-danger">
                          {t('projects.overdue')}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <span className="rounded-full border border-line px-3 py-1 text-xs">
                        {t(`projects.status.${project.status}`)}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <Link
                        to={`/projects/${project.id}/estimate`}
                        className="inline-flex min-h-11 items-center whitespace-nowrap rounded-xl bg-accent px-4 py-2 text-xs font-medium text-white hover:bg-accent-dark focus-ring"
                      >
                        {t(
                          project.status === 'proposal_sent'
                            ? 'estimates.reviewSentProposal'
                            : 'estimates.open',
                        )}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AppShell>
  )
}
