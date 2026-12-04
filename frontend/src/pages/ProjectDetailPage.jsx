import { useTranslation } from 'react-i18next'
import { Link, useNavigate, useParams } from 'react-router'

import { useProject, useSubmitProject } from '../api/useProjects.js'
import AppShell from '../components/AppShell.jsx'
import Button from '../components/Button.jsx'

function Info({ label, value }) {
  if (!value) return null
  return (
    <div>
      <dt className="text-xs tracking-label text-muted uppercase">{label}</dt>
      <dd className="mt-1 whitespace-pre-line text-sm">{value}</dd>
    </div>
  )
}

export default function ProjectDetailPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { projectId: rawId } = useParams()
  const projectId = Number(rawId)
  const query = useProject(projectId)
  const submitProject = useSubmitProject()

  if (query.isPending) {
    return (
      <AppShell title={t('pages.projects')} active="projects">
        <p role="status" className="text-sm text-muted">{t('common.loading')}</p>
      </AppShell>
    )
  }
  if (query.isError || !query.data) {
    return (
      <AppShell title={t('pages.projects')} active="projects">
        <p role="alert" className="rounded-xl border border-danger bg-white p-4 text-sm text-danger">
          {t('projects.loadError')}
        </p>
      </AppShell>
    )
  }

  const project = query.data
  const editable = ['draft', 'waiting_for_estimate', 'estimating', 'proposal_sent'].includes(
    project.status,
  )

  return (
    <AppShell title={project.title} active="projects">
      <div className="space-y-6">
        <header className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-line bg-white p-6 shadow-sm">
          <div>
            <p className="text-xs tracking-label text-muted uppercase">
              {t(`projects.status.${project.status}`)}
            </p>
            <h1 className="mt-2 text-2xl font-semibold">{project.title}</h1>
            <p className="mt-2 text-sm text-muted">{project.customer.name} · {project.site_address}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            {editable && (
              <Link
                to={`/projects/${project.id}/edit`}
                className="focus-ring inline-flex min-h-11 items-center justify-center rounded-xl border border-line-strong px-4 py-2 text-sm font-medium hover:bg-surface"
              >
                {t('projects.edit')}
              </Link>
            )}
            {project.status === 'draft' && (
              <Button
                type="button"
                disabled={submitProject.isPending}
                onClick={() =>
                  submitProject.mutate(project.id, {
                    onSuccess: () => navigate('/estimates'),
                  })
                }
              >
                {t('projects.submit')}
              </Button>
            )}
            {['waiting_for_estimate', 'estimating', 'proposal_sent'].includes(project.status) && (
              <Link
                to={`/projects/${project.id}/estimate`}
                className="focus-ring inline-flex min-h-11 items-center justify-center rounded-xl bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-dark"
              >
                {t('projects.estimate')}
              </Link>
            )}
          </div>
        </header>

        {submitProject.isError && (
          <p role="alert" className="rounded-xl border border-danger bg-white p-4 text-sm text-danger">
            {submitProject.error.message}
          </p>
        )}

        <section className="rounded-2xl border border-line bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold">{t('projectForm.sections.customer')}</h2>
          <dl className="mt-5 grid gap-5 sm:grid-cols-2">
            <Info label={t('projects.customer')} value={project.customer.name} />
            <Info label={t('customers.phone')} value={project.customer.phone} />
            <Info label={t('customers.email')} value={project.customer.email} />
            <Info label={t('projectForm.siteAddress')} value={project.site_address} />
            <Info label={t('projectForm.projectType')} value={t(`projects.types.${project.project_type}`)} />
            <Info label={t('projectForm.estimateDue')} value={project.estimate_due_date} />
            <Info label={t('projectForm.importantInstructions')} value={project.important_instructions} />
            <Info label={t('projectForm.internalNotes')} value={project.notes} />
          </dl>
        </section>

        <section className="rounded-2xl border border-line bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold">{t('projectForm.sections.siteConditions')}</h2>
          <dl className="mt-5 grid gap-5 sm:grid-cols-2">
            <Info label={t('projectForm.siteContactName')} value={project.site_contact_name} />
            <Info label={t('projectForm.siteContactPhone')} value={project.site_contact_phone} />
            <Info label={t('projectForm.siteContactEmail')} value={project.site_contact_email} />
            <Info
              label={t('projectForm.preferredContact')}
              value={
                project.site_contact_preferred_method
                  ? t(`projectForm.contactMethods.${project.site_contact_preferred_method}`)
                  : ''
              }
            />
            <Info
              label={t('projectForm.occupancy')}
              value={t(`projectForm.occupancyStatus.${project.occupancy_status}`)}
            />
            <Info label={t('projectForm.allowedWorkWindow')} value={project.allowed_work_window} />
            <Info label={t('projectForm.furnitureProtection')} value={project.furniture_protection} />
            <Info label={t('projectForm.surfaceCondition')} value={project.surface_condition} />
            <Info label={t('projectForm.repairNotes')} value={project.repair_notes} />
            <Info label={t('projectForm.accessParking')} value={project.access_parking} />
            <Info label={t('projectForm.pets')} value={project.pets} />
            <Info label={t('projectForm.colorNotes')} value={project.color_notes} />
            <Info
              label={t('projectForm.qualityRequirements')}
              value={project.quality_requirements}
            />
          </dl>
        </section>

        <section className="space-y-4 rounded-2xl border border-line bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold">{t('projectForm.sections.areas')}</h2>
          {project.areas.map((area) => (
            <article key={area.id} className="rounded-xl border border-line p-4">
              <h3 className="font-semibold">{area.name}</h3>
              <ul className="mt-3 space-y-3">
                {area.scope_items.map((item) => (
                  <li key={item.id} className="rounded-lg bg-surface p-4">
                    <p className="font-medium">{item.description}</p>
                    <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                      <Info label={t('projectForm.prep')} value={item.prep} />
                      <Info label={t('projectForm.products')} value={item.products} />
                      <Info label={t('projectForm.color')} value={item.color} />
                      <Info label={t('projectForm.sheen')} value={item.sheen} />
                      <Info label={t('projectForm.dimensions')} value={item.dimensions} />
                      <Info
                        label={t('projects.statusLabel')}
                        value={item.included ? t('projectForm.included') : t('proposal.exclusions')}
                      />
                    </dl>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </section>

        {project.photos.length > 0 && (
          <section className="rounded-2xl border border-line bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold">{t('projectForm.sections.photos')}</h2>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {project.photos.map((photo) => (
                <img
                  key={photo.id}
                  src={photo.url}
                  alt={photo.caption || t('projectForm.photoAlt')}
                  className="aspect-square w-full rounded-xl object-cover"
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </AppShell>
  )
}
