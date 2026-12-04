// React version of the projects.html mockup: counts and every project, with live data.
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'

import { useProjectSummary } from '../api/useDashboard.js'
import { useProjectList } from '../api/useProjects.js'
import ButtonLink from '../components/ButtonLink.jsx'
import PageHeader from '../components/PageHeader.jsx'
import Panel, { PanelStatus } from '../components/Panel.jsx'
import StatCard from '../components/StatCard.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import Table, { Cell } from '../components/Table.jsx'

// A draft hasn't been submitted for estimate yet, and a cancelled project never will be.
const HAS_ESTIMATE_PAGE = (status) => status !== 'draft' && status !== 'cancelled'

export default function ProjectsPage() {
  const { t } = useTranslation()
  const summary = useProjectSummary()
  const list = useProjectList()
  const projects = list.data ?? []

  const columns = [
    { key: 'project', label: t('projects.columns.project') },
    { key: 'customer', label: t('projects.columns.customer') },
    { key: 'location', label: t('projects.columns.location') },
    { key: 'status', label: t('projects.columns.status') },
    { key: 'action', label: t('projects.columns.action'), align: 'right' },
  ]

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title={t('projects.title')}
        description={t('projects.intro')}
        action={
          <ButtonLink to="/projects/new" primary>
            {t('dashboard.newProject')}
          </ButtonLink>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label={t('projects.cards.total')}
          value={summary.data?.total}
          note={t('projects.cards.totalNote')}
          loading={summary.isPending}
        />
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
      </div>

      <Panel title={t('projects.listTitle')} description={t('projects.listIntro')}>
        <PanelStatus
          query={list}
          empty={projects.length === 0}
          loadingText={t('common.loading')}
          errorText={t('common.loadError')}
          emptyText={t('dashboard.recent.empty')}
        />
        {projects.length > 0 && (
          <Table columns={columns}>
            {projects.map((project) => (
              <tr key={project.id}>
                <Cell className="font-medium">{project.title}</Cell>
                <Cell>{project.customer_name}</Cell>
                <Cell className="text-muted">{project.site_address || '—'}</Cell>
                <Cell>
                  <StatusBadge kind="projectStatus" status={project.status} />
                </Cell>
                <Cell align="right">
                  {HAS_ESTIMATE_PAGE(project.status) ? (
                    <Link
                      to={`/projects/${project.id}/estimate`}
                      className="focus-ring inline-flex min-h-11 items-center font-medium underline-offset-4 hover:underline"
                    >
                      {t('projects.openEstimate')}
                    </Link>
                  ) : (
                    <span className="text-muted">—</span>
                  )}
                </Cell>
              </tr>
            ))}
          </Table>
        )}
      </Panel>
    </div>
  )
}
