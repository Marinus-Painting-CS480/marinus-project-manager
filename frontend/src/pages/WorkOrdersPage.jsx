import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'

import { isOffice, useCurrentUser } from '../api/useAuth.js'
import { useWorkOrders } from '../api/useWorkOrders.js'
import AppShell from '../components/AppShell.jsx'

function formatDate(value, locale, missingDate) {
  if (!value) return missingDate
  return new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeZone: 'UTC',
  }).format(new Date(`${value}T00:00:00Z`))
}

export default function WorkOrdersPage() {
  const { t, i18n } = useTranslation()
  const { data: user } = useCurrentUser()
  const { data: workOrders, isPending, isError } = useWorkOrders(user)
  const officeUser = isOffice(user)

  return (
    <AppShell title={t('pages.workOrders')} active="workOrders">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold">
            {officeUser ? t('workOrders.title') : t('workOrders.myJobs')}
          </h1>
          <p className="mt-2 text-sm text-muted">
            {officeUser ? t('workOrders.subtitle') : t('workOrders.myJobsSubtitle')}
          </p>
        </div>

        {isPending && (
          <p
            role="status"
            className="rounded-2xl border border-line bg-white p-5 text-sm text-muted"
          >
            {t('workOrders.loading')}
          </p>
        )}

        {isError && (
          <p
            role="alert"
            className="rounded-xl border border-danger bg-white px-4 py-3 text-sm text-danger"
          >
            {t('workOrders.loadError')}
          </p>
        )}

        {workOrders?.length === 0 && (
          <p className="rounded-2xl border border-line bg-white p-6 text-sm text-muted shadow-sm">
            {officeUser ? t('workOrders.empty') : t('workOrders.noAssignedJobs')}
          </p>
        )}

        {workOrders?.length > 0 && (
          <div className="grid gap-4">
            {workOrders.map((workOrder) => (
              <article
                key={workOrder.id}
                className="rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-6"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <p className="text-xs font-medium tracking-label text-muted uppercase">
                      {t('workOrders.jobNumber', { id: workOrder.id })}
                    </p>
                    <h2 className="mt-2 text-lg font-semibold">
                      <Link
                        to={`/work-orders/${workOrder.id}`}
                        className="underline-offset-4 hover:underline focus-ring"
                      >
                        {workOrder.project.title}
                      </Link>
                    </h2>
                    <p className="mt-1 text-sm text-muted">{workOrder.project.site_address}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex w-fit items-center rounded-full border border-line px-3 py-1 text-xs font-medium">
                      {t(`workOrders.status.${workOrder.status}`)}
                    </span>
                    {officeUser && (
                      <Link
                        to={`/work-orders/${workOrder.id}#crew-assignment`}
                        className="focus-ring inline-flex min-h-11 items-center justify-center rounded-xl bg-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-dark"
                      >
                        {t('workOrders.assignCrew')}
                      </Link>
                    )}
                  </div>
                </div>

                <dl className="mt-5 grid gap-4 border-t border-line pt-4 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs tracking-label text-muted uppercase">
                      {t('workOrders.customer')}
                    </dt>
                    <dd className="mt-1 font-medium">{workOrder.project.customer_name}</dd>
                  </div>
                  <div>
                    <dt className="text-xs tracking-label text-muted uppercase">
                      {t('workOrders.schedule')}
                    </dt>
                    <dd className="mt-1 font-medium">
                      {formatDate(
                        workOrder.schedule.start_date,
                        i18n.language,
                        t('workOrders.notScheduled'),
                      )}
                    </dd>
                  </div>
                  {workOrder.crew.length > 0 && (
                    <div className="sm:col-span-2">
                      <dt className="text-xs tracking-label text-muted uppercase">
                        {t('workOrders.crew')}
                      </dt>
                      <dd className="mt-1 font-medium">
                        {workOrder.crew.map((member) => member.name).join(', ')}
                      </dd>
                    </div>
                  )}
                </dl>
              </article>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  )
}
