// React version of the work-orders.html mockup. Each job opens to show its details, instructions,
// agreed scope and photos (loaded only when opened). Crews see only the jobs they're assigned to.
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { isOffice, useCurrentUser } from '../api/useAuth.js'
import { useWorkOrder, useWorkOrderList } from '../api/useWorkOrders.js'
import PageHeader from '../components/PageHeader.jsx'
import Panel, { PanelStatus } from '../components/Panel.jsx'
import StatCard from '../components/StatCard.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import { formatDate } from '../format.js'

function Detail({ label, children }) {
  return (
    <div>
      <dt className="text-xs font-medium tracking-label text-muted uppercase">{label}</dt>
      <dd className="mt-1 text-sm">{children}</dd>
    </div>
  )
}

function SubHeading({ children }) {
  return <h4 className="text-xs font-semibold tracking-heading uppercase">{children}</h4>
}

function crewNames(crew, t) {
  if (crew.length === 0) return t('workOrders.notAssigned')
  return crew
    .map((member) =>
      member.is_person_in_charge ? `${member.name} (${t('workOrders.inCharge')})` : member.name,
    )
    .join(', ')
}

function WorkOrderDetails({ id }) {
  const { t, i18n } = useTranslation()
  const detail = useWorkOrder(id)
  const workOrder = detail.data

  if (!workOrder) {
    return (
      <PanelStatus
        query={detail}
        loadingText={t('common.loading')}
        errorText={t('common.loadError')}
      />
    )
  }

  const { schedule } = workOrder
  return (
    <div className="flex flex-col gap-8">
      {workOrder.warnings.length > 0 && (
        <ul role="alert" className="border-l-2 border-warning pl-3 text-sm text-warning">
          {workOrder.warnings.map((warning) => (
            <li key={warning}>{warning}</li>
          ))}
        </ul>
      )}

      <div className="grid gap-8 md:grid-cols-2">
        <section className="flex flex-col gap-4">
          <SubHeading>{t('workOrders.jobDetails')}</SubHeading>
          <dl className="grid gap-4 sm:grid-cols-2">
            <Detail label={t('workOrders.projectType')}>
              {t(`projectType.${workOrder.project.project_type}`)}
            </Detail>
            <Detail label={t('workOrders.tier')}>{workOrder.tier.name}</Detail>
            <Detail label={t('workOrders.crew')}>{crewNames(workOrder.crew, t)}</Detail>
            <Detail label={t('workOrders.startDate')}>
              {schedule.start_date
                ? formatDate(schedule.start_date, i18n.resolvedLanguage)
                : t('workOrders.schedulePending')}
            </Detail>
            {schedule.estimated_working_days != null && (
              <Detail label={t('workOrders.workingDays')}>{schedule.estimated_working_days}</Detail>
            )}
            {schedule.completion_deadline && (
              <Detail label={t('workOrders.deadline')}>
                {formatDate(schedule.completion_deadline, i18n.resolvedLanguage)}
              </Detail>
            )}
            {schedule.allowed_work_window && (
              <Detail label={t('workOrders.workWindow')}>{schedule.allowed_work_window}</Detail>
            )}
          </dl>
        </section>

        <section className="flex flex-col gap-4">
          <SubHeading>{t('workOrders.instructions')}</SubHeading>
          {/* Typed by the office: shown exactly as written, never translated */}
          <p className="text-sm whitespace-pre-line">
            {workOrder.important_instructions || t('workOrders.noInstructions')}
          </p>
        </section>
      </div>

      <section className="flex flex-col gap-4">
        <SubHeading>{t('workOrders.scope')}</SubHeading>
        {workOrder.scope.map((area) => (
          <div key={area.area}>
            <p className="text-sm font-medium">{area.area}</p>
            <ul className="mt-2 flex flex-col gap-2 border-l border-line pl-4">
              {area.items.map((item, index) => (
                <li key={index} className="text-sm">
                  {item.description}
                  {[item.products, item.color, item.sheen].some(Boolean) && (
                    <span className="text-muted">
                      {' · '}
                      {[item.products, item.color, item.sheen].filter(Boolean).join(' · ')}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
        {workOrder.exclusions.length > 0 && (
          <p className="text-sm text-muted">
            {t('workOrders.excluded')}:{' '}
            {workOrder.exclusions.map((item) => `${item.area} – ${item.description}`).join('; ')}
          </p>
        )}
      </section>

      {workOrder.photos.length > 0 && (
        <section className="flex flex-col gap-4">
          <SubHeading>{t('workOrders.photos')}</SubHeading>
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {workOrder.photos.map((photo) => (
              <li key={photo.id}>
                <img
                  src={photo.url}
                  alt={photo.caption || photo.area || t('workOrders.photo')}
                  loading="lazy"
                  className="aspect-4/3 w-full max-w-full border border-line object-cover"
                />
                <p className="mt-1 text-xs text-muted">{photo.caption || photo.area}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

function WorkOrderItem({ workOrder }) {
  const { t, i18n } = useTranslation()
  const [open, setOpen] = useState(false)
  const start = workOrder.schedule.start_date

  return (
    <details
      className="border-t border-line first:border-t-0"
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary className="focus-ring flex min-h-11 cursor-pointer list-none flex-wrap items-center justify-between gap-3 py-4">
        <div className="min-w-0">
          <p className="text-xs tracking-label text-muted uppercase">
            {t('workOrders.number', { id: workOrder.id })}
          </p>
          <p className="font-medium">{workOrder.project.title}</p>
          <p className="text-sm text-muted">{workOrder.project.site_address}</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-muted">
            {start ? formatDate(start, i18n.resolvedLanguage) : t('workOrders.schedulePending')}
          </span>
          <StatusBadge kind="workOrderStatus" status={workOrder.status} />
          <span aria-hidden="true" className="text-muted">
            {open ? '−' : '+'}
          </span>
        </div>
      </summary>
      {open && (
        <div className="pb-8">
          <WorkOrderDetails id={workOrder.id} />
        </div>
      )}
    </details>
  )
}

export default function WorkOrdersPage() {
  const { t } = useTranslation()
  const { data: user } = useCurrentUser()
  const office = isOffice(user)
  const list = useWorkOrderList()
  const workOrders = list.data ?? []
  const completed = workOrders.filter((workOrder) => workOrder.status === 'completed').length

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title={t('workOrders.title')}
        description={office ? t('workOrders.intro') : t('dashboard.introField')}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        {office && (
          <StatCard
            label={t('workOrders.cards.total')}
            value={workOrders.length}
            note={t('workOrders.cards.totalNote')}
            loading={list.isPending}
          />
        )}
        <StatCard
          label={t('workOrders.cards.open')}
          value={workOrders.length - completed}
          note={
            office ? t('dashboard.cards.workOrdersNote') : t('dashboard.cards.myWorkOrdersNote')
          }
          loading={list.isPending}
        />
        {office && (
          <StatCard
            label={t('workOrders.cards.completed')}
            value={completed}
            note={t('workOrders.cards.completedNote')}
            loading={list.isPending}
          />
        )}
      </div>

      <Panel title={t('workOrders.listTitle')} description={t('workOrders.listIntro')}>
        <PanelStatus
          query={list}
          empty={workOrders.length === 0}
          loadingText={t('common.loading')}
          errorText={t('common.loadError')}
          emptyText={t('workOrders.empty')}
        />
        {workOrders.length > 0 && (
          <div>
            {workOrders.map((workOrder) => (
              <WorkOrderItem key={workOrder.id} workOrder={workOrder} />
            ))}
          </div>
        )}
      </Panel>
    </div>
  )
}
