// The estimator's queue: projects waiting for an estimate or for the customer's answer,
// earliest due date first. Each one opens its estimate (the estimate.html mockup).
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'

import { useEstimateQueue } from '../api/useProjects.js'
import PageHeader from '../components/PageHeader.jsx'
import Panel, { PanelStatus } from '../components/Panel.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import Table, { Cell } from '../components/Table.jsx'
import { formatDate } from '../format.js'

export default function EstimatesPage() {
  const { t, i18n } = useTranslation()
  const queue = useEstimateQueue()
  const projects = queue.data ?? []

  const columns = [
    { key: 'project', label: t('projects.columns.project') },
    { key: 'customer', label: t('projects.columns.customer') },
    { key: 'due', label: t('estimates.columns.due') },
    { key: 'status', label: t('projects.columns.status') },
    { key: 'action', label: t('projects.columns.action'), align: 'right' },
  ]

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title={t('estimates.title')} description={t('estimates.intro')} />

      <Panel title={t('estimates.queueTitle')} description={t('estimates.queueIntro')}>
        <PanelStatus
          query={queue}
          empty={projects.length === 0}
          loadingText={t('common.loading')}
          errorText={t('common.loadError')}
          emptyText={t('estimates.empty')}
        />
        {projects.length > 0 && (
          <Table columns={columns}>
            {projects.map((project) => (
              <tr key={project.id}>
                <Cell>
                  <p className="font-medium">{project.title}</p>
                  <p className="text-muted">{t(`projectType.${project.project_type}`)}</p>
                </Cell>
                <Cell>{project.customer_name}</Cell>
                <Cell>
                  <p>{formatDate(project.estimate_due_date, i18n.resolvedLanguage)}</p>
                  {project.is_overdue && (
                    <p className="text-xs font-medium tracking-label text-warning uppercase">
                      {t('dashboard.recent.overdue')}
                    </p>
                  )}
                </Cell>
                <Cell>
                  <StatusBadge kind="projectStatus" status={project.status} />
                </Cell>
                <Cell align="right">
                  <Link
                    to={`/projects/${project.id}/estimate`}
                    className="focus-ring inline-flex min-h-11 items-center font-medium underline-offset-4 hover:underline"
                  >
                    {t('projects.openEstimate')}
                  </Link>
                </Cell>
              </tr>
            ))}
          </Table>
        )}
      </Panel>
    </div>
  )
}
