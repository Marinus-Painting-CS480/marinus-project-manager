import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useSearchParams } from 'react-router'

import { useProjects } from '../api/useProjects.js'
import AppShell from '../components/AppShell.jsx'

const STATUSES = [
  'draft',
  'waiting_for_estimate',
  'estimating',
  'proposal_sent',
  'approved',
  'cancelled',
]

export default function ProjectsPage() {
  const { t, i18n } = useTranslation()
  const [searchParams, setSearchParams] = useSearchParams()
  const [search, setSearch] = useState(searchParams.get('search') ?? '')
  const status = searchParams.get('status') ?? ''
  const params = { ordering: 'newest' }
  if (search.trim()) params.search = search.trim()
  if (status) params.status = status
  const query = useProjects(params)

  function setStatus(value) {
    const next = new URLSearchParams(searchParams)
    if (value) next.set('status', value)
    else next.delete('status')
    setSearchParams(next, { replace: true })
  }

  return (
    <AppShell title={t('pages.projects')} active="projects">
      <div className="space-y-6">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold">{t('projects.title')}</h1>
            <p className="mt-2 text-sm text-muted">{t('projects.subtitle')}</p>
          </div>
          <Link
            to="/projects/new"
            className="focus-ring inline-flex min-h-11 items-center justify-center rounded-xl bg-accent px-5 py-3 text-sm font-medium text-white hover:bg-accent-dark"
          >
            {t('projects.new')}
          </Link>
        </header>

        <div className="grid gap-4 rounded-2xl border border-line bg-white p-4 shadow-sm sm:grid-cols-[1fr_16rem] sm:p-5">
          <label className="flex flex-col gap-2">
            <span className="text-xs font-medium tracking-label text-muted uppercase">
              {t('common.search')}
            </span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t('projects.searchPlaceholder')}
              className="min-h-11 rounded-xl border border-line-strong px-3 py-2 text-base focus-ring"
            />
          </label>
          <label className="flex flex-col gap-2">
            <span className="text-xs font-medium tracking-label text-muted uppercase">
              {t('projects.statusFilter')}
            </span>
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              className="min-h-11 rounded-xl border border-line-strong bg-white px-3 py-2 text-base focus-ring"
            >
              <option value="">{t('projects.allStatuses')}</option>
              {STATUSES.map((value) => (
                <option key={value} value={value}>
                  {t(`projects.status.${value}`)}
                </option>
              ))}
            </select>
          </label>
        </div>

        {query.isPending && (
          <p role="status" className="rounded-2xl border border-line bg-white p-5 text-sm text-muted">
            {t('projects.loading')}
          </p>
        )}
        {query.isError && (
          <p role="alert" className="rounded-xl border border-danger bg-white p-4 text-sm text-danger">
            {t('projects.loadError')}
          </p>
        )}
        {query.data?.length === 0 && (
          <p className="rounded-2xl border border-line bg-white p-6 text-sm text-muted">
            {t('projects.empty')}
          </p>
        )}
        {query.data?.length > 0 && (
          <div className="overflow-x-auto rounded-2xl border border-line bg-white shadow-sm">
            <table className="w-full min-w-max text-left text-sm">
              <thead className="border-b border-line bg-surface text-xs tracking-label text-muted uppercase">
                <tr>
                  {['project', 'customer', 'site', 'due', 'statusLabel'].map((column) => (
                    <th key={column} scope="col" className="px-4 py-3 font-medium">
                      {t(`projects.${column}`)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {query.data.map((project) => (
                  <tr key={project.id} className="border-b border-line last:border-0">
                    <td className="px-4 py-4">
                      <Link
                        to={`/projects/${project.id}`}
                        className="font-medium underline-offset-4 hover:underline"
                      >
                        {project.title}
                      </Link>
                    </td>
                    <td className="px-4 py-4">{project.customer_name}</td>
                    <td className="max-w-64 truncate px-4 py-4 text-muted">
                      {project.site_address}
                    </td>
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
