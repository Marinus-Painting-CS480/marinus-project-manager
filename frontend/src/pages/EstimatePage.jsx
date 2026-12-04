// React version of the estimate.html mockup: the project, its estimate lines and the server's
// totals, plus the proposal versions sent so far. Read-only for now: editing prices, sending
// proposals and approval come later.
import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router'

import { useProject, useProjectEstimate, useStartEstimate } from '../api/useProjects.js'
import ButtonLink from '../components/ButtonLink.jsx'
import { buttonClass } from '../components/buttonClass.js'
import PageHeader from '../components/PageHeader.jsx'
import Panel, { PanelStatus } from '../components/Panel.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import Table, { Cell } from '../components/Table.jsx'
import { formatDate, formatMoney } from '../format.js'

function TotalRow({ label, value, strong = false }) {
  return (
    <div
      className={`flex items-baseline justify-between gap-4 py-3 ${strong ? 'text-lg font-semibold' : 'text-sm'}`}
    >
      <dt className={strong ? '' : 'text-muted'}>{label}</dt>
      <dd>{value}</dd>
    </div>
  )
}

function EstimateDetails({ estimate }) {
  const { t, i18n } = useTranslation()
  const money = (value) => formatMoney(value, i18n.resolvedLanguage)

  const columns = [
    { key: 'area', label: t('estimate.columns.area') },
    { key: 'description', label: t('estimate.columns.description') },
    { key: 'quantity', label: t('estimate.columns.quantity'), align: 'right' },
    { key: 'price', label: t('estimate.columns.unitPrice'), align: 'right' },
    { key: 'amount', label: t('estimate.columns.amount'), align: 'right' },
  ]

  return (
    <>
      <Panel title={t('estimate.itemsTitle')} description={t('estimate.itemsIntro')}>
        {estimate.items.length === 0 ? (
          <p className="text-sm text-muted">{t('estimate.noItems')}</p>
        ) : (
          <Table columns={columns}>
            {estimate.items.map((item) => (
              <tr key={item.id}>
                <Cell className="font-medium">{item.area_name || '—'}</Cell>
                <Cell>
                  {item.description}
                  {item.optional && (
                    <span className="ml-2 text-xs font-medium tracking-label text-muted uppercase">
                      {t('estimate.optional')}
                    </span>
                  )}
                </Cell>
                <Cell align="right">{Number(item.quantity)}</Cell>
                <Cell align="right">{money(item.unit_price)}</Cell>
                <Cell align="right" className="font-medium">
                  {money(item.line_total)}
                </Cell>
              </tr>
            ))}
          </Table>
        )}
      </Panel>

      <div className="grid gap-4 md:grid-cols-2">
        <Panel title={t('estimate.summaryTitle')}>
          <dl className="divide-y divide-line">
            <TotalRow
              label={t('estimate.tier')}
              value={estimate.tier?.name ?? t('estimate.noTier')}
            />
            <TotalRow label={t('estimate.baseTotal')} value={money(estimate.totals.base_total)} />
            <TotalRow
              label={t('estimate.optionalTotal')}
              value={money(estimate.totals.optional_total)}
            />
            <TotalRow
              label={t('estimate.contractTotal')}
              value={money(estimate.totals.contract_total)}
              strong
            />
          </dl>
        </Panel>

        <Panel title={t('estimate.proposalsTitle')}>
          {estimate.proposals.length === 0 ? (
            <p className="text-sm text-muted">{t('estimate.noProposals')}</p>
          ) : (
            <ul className="divide-y divide-line">
              {estimate.proposals.map((proposal) => (
                <li
                  key={proposal.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <div>
                    <p className="font-medium">
                      {t('estimate.version', { version: proposal.version })}
                    </p>
                    <p className="text-sm text-muted">
                      {formatDate(proposal.created_at, i18n.resolvedLanguage)} ·{' '}
                      {money(proposal.base_total)}
                    </p>
                  </div>
                  <StatusBadge kind="proposalStatus" status={proposal.status} />
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </>
  )
}

export default function EstimatePage() {
  const { t } = useTranslation()
  const projectId = Number(useParams().projectId)
  const project = useProject(projectId)
  const start = useStartEstimate(projectId)
  // Right after Start estimate the estimate is already in hand, before the project reloads.
  const hasEstimate = project.data?.has_estimate === true || start.isSuccess
  const estimate = useProjectEstimate(projectId, { enabled: hasEstimate })
  const isDraft = project.data?.status === 'draft'

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title={t('estimate.title')}
        description={t('estimate.intro')}
        action={<ButtonLink to="/estimates">{t('estimate.back')}</ButtonLink>}
      />

      <Panel title={t('estimate.projectInfo')}>
        <PanelStatus
          query={project}
          loadingText={t('common.loading')}
          errorText={t('common.loadError')}
        />
        {project.data && (
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xl font-medium">{project.data.title}</p>
              <p className="mt-1 text-sm text-muted">
                {t(`projectType.${project.data.project_type}`)}
                {project.data.site_address && ` · ${project.data.site_address}`}
              </p>
              <p className="mt-1 text-sm text-muted">{project.data.customer.name}</p>
            </div>
            <StatusBadge kind="projectStatus" status={project.data.status} />
          </div>
        )}
      </Panel>

      {project.data && !hasEstimate && (
        <Panel title={t('estimate.notStartedTitle')}>
          <p className="text-sm text-muted">
            {isDraft ? t('estimate.draftNote') : t('estimate.notStartedNote')}
          </p>
          {start.isError && (
            <p role="alert" className="text-sm text-danger">
              {t('estimate.startError')}
            </p>
          )}
          {!isDraft && (
            <button
              type="button"
              onClick={() => start.mutate()}
              disabled={start.isPending}
              className={`${buttonClass(true)} self-start disabled:opacity-60`}
            >
              {start.isPending ? t('common.loading') : t('estimate.start')}
            </button>
          )}
        </Panel>
      )}

      {hasEstimate && (
        <>
          <PanelStatus
            query={estimate}
            loadingText={t('common.loading')}
            errorText={t('common.loadError')}
          />
          {estimate.data && <EstimateDetails estimate={estimate.data} />}
        </>
      )}
    </div>
  )
}
