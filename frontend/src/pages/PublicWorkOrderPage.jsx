import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router'

import { usePublicWorkOrder } from '../api/useProjects.js'
import PublicPageShell from '../components/PublicPageShell.jsx'

function formatDate(value, locale) {
  if (!value) return ''
  return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'UTC' }).format(
    new Date(`${value}T00:00:00Z`),
  )
}

export default function PublicWorkOrderPage() {
  const { t, i18n } = useTranslation()
  const { token } = useParams()
  const query = usePublicWorkOrder(token)

  if (query.isPending) {
    return (
      <PublicPageShell>
        <p role="status" className="rounded-2xl border border-line bg-white p-6 text-sm text-muted">
          {t('customerWorkOrder.loading')}
        </p>
      </PublicPageShell>
    )
  }
  if (query.isError || !query.data) {
    return (
      <PublicPageShell>
        <p role="alert" className="rounded-2xl border border-danger bg-white p-6 text-sm text-danger">
          {t('customerWorkOrder.loadError')}
        </p>
      </PublicPageShell>
    )
  }

  const workOrder = query.data
  const schedule = workOrder.schedule

  return (
    <PublicPageShell>
      <header className="rounded-2xl border border-line bg-white p-6 shadow-sm sm:p-8">
        <p className="text-xs tracking-label text-muted uppercase">{t('customerWorkOrder.title')}</p>
        <h1 className="mt-2 text-2xl font-semibold">{workOrder.project.title}</h1>
        <p className="mt-2 text-sm text-muted">{workOrder.project.customer_name} · {workOrder.project.site_address}</p>
        <p className="mt-4 inline-flex rounded-full border border-line px-3 py-1 text-xs">
          {t(`workOrders.status.${workOrder.status}`)}
        </p>
        <p className="mt-4 text-sm text-muted">{t('customerWorkOrder.subtitle')}</p>
      </header>

      <section className="rounded-2xl border border-line bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold">{t('customerWorkOrder.tier')}</h2>
        <p className="mt-2 font-medium">{workOrder.tier.name}</p>
        <p className="mt-1 whitespace-pre-line text-sm text-muted">{workOrder.tier.description}</p>
      </section>

      <section className="rounded-2xl border border-line bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold">{t('customerWorkOrder.scope')}</h2>
        <div className="mt-4 space-y-4">
          {workOrder.scope.map((area) => (
            <article key={area.area} className="rounded-xl border border-line p-4">
              <h3 className="font-semibold">{area.area}</h3>
              <ul className="mt-3 divide-y divide-line">
                {area.items.map((item, index) => (
                  <li key={`${area.area}-${index}`} className="py-3">
                    <p className="font-medium">{item.description}</p>
                    <p className="mt-1 text-sm text-muted">
                      {[item.prep, item.products, item.color, item.sheen, item.dimensions]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
        {workOrder.exclusions.length > 0 && (
          <div className="mt-5 border-t border-line pt-4">
            <h3 className="font-medium">{t('customerWorkOrder.exclusions')}</h3>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted">
              {workOrder.exclusions.map((item, index) => (
                <li key={`${item.area}-${index}`}>{item.area}: {item.description}</li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-line bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold">{t('customerWorkOrder.schedule')}</h2>
        <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-muted">{t('customerWorkOrder.start')}</dt>
            <dd className="mt-1 font-medium">{formatDate(schedule.start_date, i18n.language) || t('projects.noDueDate')}</dd>
          </div>
          <div>
            <dt className="text-muted">{t('customerWorkOrder.arrival')}</dt>
            <dd className="mt-1 font-medium">{schedule.arrival_time?.slice(0, 5) || t('projects.noDueDate')}</dd>
          </div>
          <div>
            <dt className="text-muted">{t('customerWorkOrder.days')}</dt>
            <dd className="mt-1 font-medium">{schedule.estimated_working_days ?? t('projects.noDueDate')}</dd>
          </div>
          <div>
            <dt className="text-muted">{t('customerWorkOrder.deadline')}</dt>
            <dd className="mt-1 font-medium">{formatDate(schedule.completion_deadline, i18n.language) || t('projects.noDueDate')}</dd>
          </div>
          {schedule.allowed_work_window && (
            <div className="sm:col-span-2">
              <dt className="text-muted">{t('customerWorkOrder.workWindow')}</dt>
              <dd className="mt-1 font-medium">{schedule.allowed_work_window}</dd>
            </div>
          )}
        </dl>
      </section>

      {workOrder.crew.length > 0 && (
        <section className="rounded-2xl border border-line bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold">{t('customerWorkOrder.crew')}</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {workOrder.crew.map((member) => (
              <li key={member.name}>
                {member.name}
                {member.is_person_in_charge ? ` · ${t('workOrderDetail.personInCharge')}` : ''}
              </li>
            ))}
          </ul>
        </section>
      )}
    </PublicPageShell>
  )
}
