import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'

import { useCurrentUser } from '../api/useAuth.js'
import { useCustomerProposals, useCustomerWorkOrders } from '../api/useProjects.js'
import AppShell from '../components/AppShell.jsx'

function formatDate(value, locale) {
  if (!value) return ''
  return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'UTC' }).format(
    new Date(`${value}T00:00:00Z`),
  )
}

export default function CustomerPortalPage() {
  const { t, i18n } = useTranslation()
  const { data: user } = useCurrentUser()
  const proposals = useCustomerProposals()
  const workOrders = useCustomerWorkOrders()

  return (
    <AppShell title={t('customerPortal.title')} active="customerPortal">
      <div className="space-y-8">
        <header>
          <h1 className="text-2xl font-semibold">{t('customerPortal.title')}</h1>
          <p className="mt-2 text-sm text-muted">{t('customerPortal.subtitle')}</p>
        </header>

        {!user?.customer_id ? (
          <p className="rounded-2xl border border-line bg-white p-5 text-sm text-muted">
            {t('customerPortal.unlinked')}
          </p>
        ) : proposals.isError || workOrders.isError ? (
          <p
            role="alert"
            className="rounded-2xl border border-danger bg-white p-5 text-sm text-danger"
          >
            {t('customerPortal.loadError')}
          </p>
        ) : proposals.isPending || workOrders.isPending ? (
          <p role="status" className="text-sm text-muted">
            {t('common.loading')}
          </p>
        ) : (
          <>
            <section className="space-y-4">
              <h2 className="text-xl font-semibold">{t('customerPortal.proposals')}</h2>
              {proposals.data.length === 0 ? (
                <p className="rounded-2xl border border-line bg-white p-5 text-sm text-muted">
                  {t('customerPortal.noProposals')}
                </p>
              ) : (
                <ul className="space-y-3">
                  {proposals.data.map((proposal) => (
                    <li
                      key={proposal.id}
                      className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-white p-5 shadow-sm"
                    >
                      <div>
                        <p className="font-semibold">{proposal.project_title}</p>
                        <p className="mt-1 text-sm text-muted">
                          {t('estimates.version', { number: proposal.version })} ·{' '}
                          {t(`estimates.proposalStatus.${proposal.status}`)}
                        </p>
                        <p className="mt-2 text-sm">{proposal.snapshot.project.site_address}</p>
                        <p className="mt-1 text-sm font-medium">
                          {t('proposal.baseTotal')}: ${proposal.snapshot.base_total}
                        </p>
                      </div>
                      <Link
                        to={`/customer/portal/proposals/${proposal.id}`}
                        className="focus-ring inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-accent-dark"
                      >
                        {t('customerPortal.openProposal')}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-semibold">{t('customerPortal.workOrders')}</h2>
              {workOrders.data.length === 0 ? (
                <p className="rounded-2xl border border-line bg-white p-5 text-sm text-muted">
                  {t('customerPortal.noWorkOrders')}
                </p>
              ) : (
                <ul className="space-y-4">
                  {workOrders.data.map((workOrder) => (
                    <li
                      key={workOrder.id}
                      className="space-y-4 rounded-2xl border border-line bg-white p-5 shadow-sm"
                    >
                      <header>
                        <p className="text-xs tracking-label text-muted uppercase">
                          {t(`workOrders.status.${workOrder.status}`)}
                        </p>
                        <h3 className="mt-1 text-lg font-semibold">{workOrder.project.title}</h3>
                        <p className="text-sm text-muted">{workOrder.project.site_address}</p>
                      </header>
                      <p className="text-sm">
                        {workOrder.tier.name} · {workOrder.tier.description}
                      </p>
                      <p className="text-sm">
                        {t('customerWorkOrder.start')}:{' '}
                        {formatDate(workOrder.schedule.start_date, i18n.language) ||
                          t('projects.noDueDate')}
                      </p>
                      <div className="space-y-3">
                        {workOrder.scope.map((area) => (
                          <section
                            key={`${workOrder.id}-${area.area}`}
                            className="rounded-xl bg-surface p-4"
                          >
                            <h4 className="font-medium">{area.area}</h4>
                            <ul className="mt-2 space-y-2 text-sm">
                              {area.items.map((item, index) => (
                                <li key={`${workOrder.id}-${area.area}-${index}`}>
                                  {item.description}
                                </li>
                              ))}
                            </ul>
                          </section>
                        ))}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
      </div>
    </AppShell>
  )
}
