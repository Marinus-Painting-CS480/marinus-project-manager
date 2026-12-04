import { useEffect, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useNavigate, useParams } from 'react-router'

import { ApiError, projects } from '../api/client.js'
import {
  PROJECTS_KEY,
  useCustomers,
  useProject,
  useSaveProject,
  useSubmitProject,
} from '../api/useProjects.js'
import AppShell from '../components/AppShell.jsx'
import Button from '../components/Button.jsx'
import Field from '../components/Field.jsx'

const newScopeItem = () => ({
  description: '',
  prep: '',
  products: '',
  color: '',
  sheen: '',
  dimensions: '',
  unit: '',
  quantity: '',
  included: true,
  optional: false,
})

const newArea = () => ({ name: '', scope_items: [newScopeItem()] })

const newProject = () => ({
  customer_id: '',
  customer: { name: '', email: '', phone: '' },
  title: '',
  site_address: '',
  project_type: 'interior',
  status: 'draft',
  notes: '',
  important_instructions: '',
  site_contact_name: '',
  site_contact_phone: '',
  site_contact_email: '',
  site_contact_preferred_method: '',
  occupancy_status: 'unknown',
  furniture_protection: '',
  surface_condition: '',
  repair_notes: '',
  access_parking: '',
  pets: '',
  allowed_work_window: '',
  color_notes: '',
  quality_requirements: '',
  estimate_due_date: '',
  requested_start_date: '',
  requested_end_date: '',
  areas: [newArea()],
})

function projectToForm(project) {
  return {
    ...newProject(),
    ...project,
    customer_id: String(project.customer.id),
    customer: project.customer,
    areas: project.areas.map((area) => ({
      ...area,
      scope_items: area.scope_items.length
        ? area.scope_items.map((item) => ({
            ...item,
            quantity: item.quantity ?? '',
          }))
        : [newScopeItem()],
    })),
  }
}

function Section({ number, title, children }) {
  return (
    <section className="border-t border-line pt-6">
      <h2 className="mb-6 flex items-baseline gap-4 text-xs font-semibold tracking-heading uppercase">
        <span className="text-accent">{number}</span>
        {title}
      </h2>
      {children}
    </section>
  )
}

function displayedError(error, fallback) {
  if (error instanceof ApiError && error.message) return error.message
  return fallback
}

export default function ProjectFormPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { projectId: routeProjectId } = useParams()
  const projectId = routeProjectId ? Number(routeProjectId) : null
  const queryClient = useQueryClient()
  const projectQuery = useProject(projectId)
  const customerQuery = useCustomers()
  const saveProject = useSaveProject()
  const submitProject = useSubmitProject()
  const [form, setForm] = useState(newProject)
  const [customerMode, setCustomerMode] = useState(projectId ? 'existing' : 'new')
  const [loadedProjectId, setLoadedProjectId] = useState(null)
  const [selectedFiles, setSelectedFiles] = useState([])
  const [failure, setFailure] = useState(null)
  const [saveMessage, setSaveMessage] = useState('')

  useEffect(() => {
    if (projectQuery.data && loadedProjectId !== projectQuery.data.id) {
      setForm(projectToForm(projectQuery.data))
      setCustomerMode('existing')
      setLoadedProjectId(projectQuery.data.id)
    }
  }, [projectQuery.data, loadedProjectId])

  const deletePhoto = useMutation({
    mutationFn: projects.deletePhoto,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: PROJECTS_KEY }),
  })

  const updateForm = (name, value) => setForm((current) => ({ ...current, [name]: value }))

  const updateArea = (areaIndex, name, value) =>
    setForm((current) => ({
      ...current,
      areas: current.areas.map((area, index) =>
        index === areaIndex ? { ...area, [name]: value } : area,
      ),
    }))

  const updateScopeItem = (areaIndex, itemIndex, name, value) =>
    setForm((current) => ({
      ...current,
      areas: current.areas.map((area, index) =>
        index === areaIndex
          ? {
              ...area,
              scope_items: area.scope_items.map((item, scopeIndex) =>
                scopeIndex === itemIndex ? { ...item, [name]: value } : item,
              ),
            }
          : area,
      ),
    }))

  const removeArea = (areaIndex) =>
    setForm((current) => ({
      ...current,
      areas: current.areas.filter((_, index) => index !== areaIndex),
    }))

  const addScopeItem = (areaIndex) =>
    setForm((current) => ({
      ...current,
      areas: current.areas.map((area, index) =>
        index === areaIndex
          ? { ...area, scope_items: [...area.scope_items, newScopeItem()] }
          : area,
      ),
    }))

  const removeScopeItem = (areaIndex, itemIndex) =>
    setForm((current) => ({
      ...current,
      areas: current.areas.map((area, index) =>
        index === areaIndex
          ? {
              ...area,
              scope_items: area.scope_items.filter((_, scopeIndex) => scopeIndex !== itemIndex),
            }
          : area,
      ),
    }))

  async function handleSubmit(event) {
    event.preventDefault()
    setFailure(null)
    setSaveMessage('')
    const shouldSubmit = event.nativeEvent.submitter?.value === 'submit'
    let stage = 'save'

    try {
      const payload = {
        customer_id: customerMode === 'existing' ? Number(form.customer_id) || null : null,
        customer:
          customerMode === 'new'
            ? {
                name: form.customer.name.trim(),
                email: form.customer.email.trim(),
                phone: form.customer.phone.trim(),
              }
            : null,
        title: form.title,
        site_address: form.site_address,
        project_type: form.project_type,
        notes: form.notes,
        important_instructions: form.important_instructions,
        site_contact_name: form.site_contact_name,
        site_contact_phone: form.site_contact_phone,
        site_contact_email: form.site_contact_email,
        site_contact_preferred_method: form.site_contact_preferred_method,
        occupancy_status: form.occupancy_status,
        furniture_protection: form.furniture_protection,
        surface_condition: form.surface_condition,
        repair_notes: form.repair_notes,
        access_parking: form.access_parking,
        pets: form.pets,
        allowed_work_window: form.allowed_work_window,
        color_notes: form.color_notes,
        quality_requirements: form.quality_requirements,
        estimate_due_date: form.estimate_due_date || null,
        requested_start_date: form.requested_start_date || null,
        requested_end_date: form.requested_end_date || null,
        areas: form.areas
          .filter((area) => area.name.trim())
          .map((area) => ({
            id: area.id,
            name: area.name.trim(),
            scope_items: area.scope_items
              .filter((item) => item.description.trim())
              .map((item) => ({
                id: item.id,
                description: item.description.trim(),
                prep: item.prep,
                products: item.products,
                color: item.color,
                sheen: item.sheen,
                dimensions: item.dimensions,
                unit: item.unit,
                quantity: item.quantity || null,
                included: item.included,
                optional: item.optional,
              })),
          })),
      }
      const saved = await saveProject.mutateAsync({ id: projectId, payload })
      stage = 'photos'
      if (selectedFiles.length) {
        await projects.uploadPhotos(saved.id, selectedFiles)
        setSelectedFiles([])
      }
      if (shouldSubmit) {
        stage = 'submit'
        await submitProject.mutateAsync(saved.id)
      } else {
        setSaveMessage(t('projectForm.saved'))
      }
      navigate(`/projects/${saved.id}`)
    } catch (error) {
      setFailure({
        stage,
        message: displayedError(error, t('projectForm.errors.generic')),
      })
    }
  }

  if (projectId && projectQuery.isPending) {
    return (
      <AppShell title={t('projectForm.editTitle')} active="projects">
        <p role="status" className="text-sm text-muted">
          {t('common.loading')}
        </p>
      </AppShell>
    )
  }

  if (projectId && (projectQuery.isError || !projectQuery.data)) {
    return (
      <AppShell title={t('projectForm.editTitle')} active="projects">
        <p role="alert" className="rounded-xl border border-danger bg-white p-4 text-sm text-danger">
          {t('projectForm.errors.load')}
        </p>
      </AppShell>
    )
  }

  const project = projectQuery.data
  const title = projectId ? t('projectForm.editTitle') : t('projectForm.newTitle')
  const busy = saveProject.isPending || submitProject.isPending

  return (
    <AppShell title={title} active="projects">
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-12 rounded-2xl border border-line bg-white p-6 shadow-sm sm:p-10"
      >
        <header>
          <p className="text-xs tracking-label text-muted uppercase">
            {project ? t(`projects.status.${project.status}`) : t('projectForm.draft')}
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-2 text-sm text-muted">{t('projectForm.intro')}</p>
        </header>

        {failure && (
          <p role="alert" className="rounded-xl border border-danger bg-white p-4 text-sm text-danger">
            {failure.stage === 'save'
              ? t('projectForm.errors.save', { message: failure.message })
              : failure.stage === 'photos'
                ? t('projectForm.errors.photos', { message: failure.message })
                : t('projectForm.errors.submit', { message: failure.message })}
          </p>
        )}

        {saveMessage && (
          <p role="status" className="rounded-xl border border-line bg-surface p-4 text-sm">
            {saveMessage}
          </p>
        )}

        <Section number="01" title={t('projectForm.sections.customer')}>
          <div className="space-y-5">
            <div className="flex flex-wrap gap-5 text-sm">
              <label className="flex min-h-11 items-center gap-2">
                <input
                  type="radio"
                  name="customer_mode"
                  checked={customerMode === 'existing'}
                  onChange={() => setCustomerMode('existing')}
                />
                {t('projectForm.existingCustomer')}
              </label>
              <label className="flex min-h-11 items-center gap-2">
                <input
                  type="radio"
                  name="customer_mode"
                  checked={customerMode === 'new'}
                  onChange={() => {
                    setCustomerMode('new')
                    updateForm('customer_id', '')
                  }}
                />
                {t('projectForm.newCustomer')}
              </label>
            </div>
            {customerMode === 'existing' ? (
              <div className="space-y-2">
                <Field
                  label={t('projectForm.customer')}
                  name="customer_id"
                  as="select"
                  required
                  value={form.customer_id}
                  onChange={(event) => updateForm('customer_id', event.target.value)}
                >
                  <option value="">{t('projectForm.selectCustomer')}</option>
                  {customerQuery.data?.map((customer) => (
                    <option key={customer.id} value={customer.id}>
                      {customer.name} {customer.phone ? `· ${customer.phone}` : ''}
                    </option>
                  ))}
                </Field>
                {customerQuery.isError && (
                  <p role="alert" className="text-sm text-danger">
                    {t('projectForm.errors.customers')}
                  </p>
                )}
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2">
                <Field
                  label={t('customers.name')}
                  name="customer.name"
                  required
                  className="sm:col-span-2"
                  value={form.customer.name}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      customer: { ...current.customer, name: event.target.value },
                    }))
                  }
                />
                <Field
                  label={t('customers.phone')}
                  name="customer.phone"
                  type="tel"
                  value={form.customer.phone}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      customer: { ...current.customer, phone: event.target.value },
                    }))
                  }
                />
                <Field
                  label={t('customers.email')}
                  name="customer.email"
                  type="email"
                  value={form.customer.email}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      customer: { ...current.customer, email: event.target.value },
                    }))
                  }
                />
              </div>
            )}
          </div>
        </Section>

        <Section number="02" title={t('projectForm.sections.visit')}>
          <div className="grid gap-6 sm:grid-cols-2">
            <Field
              label={t('projectForm.title')}
              name="title"
              required
              className="sm:col-span-2"
              value={form.title}
              onChange={(event) => updateForm('title', event.target.value)}
            />
            <Field
              label={t('projectForm.siteAddress')}
              name="site_address"
              required
              className="sm:col-span-2"
              value={form.site_address}
              onChange={(event) => updateForm('site_address', event.target.value)}
            />
            <Field
              label={t('projectForm.projectType')}
              name="project_type"
              as="select"
              value={form.project_type}
              onChange={(event) => updateForm('project_type', event.target.value)}
            >
              {['interior', 'exterior', 'both'].map((type) => (
                <option key={type} value={type}>
                  {t(`projectForm.types.${type}`)}
                </option>
              ))}
            </Field>
            <Field
              label={t('projectForm.estimateDue')}
              name="estimate_due_date"
              type="date"
              value={form.estimate_due_date || ''}
              onChange={(event) => updateForm('estimate_due_date', event.target.value)}
            />
            <Field
              label={t('projectForm.requestedStart')}
              name="requested_start_date"
              type="date"
              value={form.requested_start_date || ''}
              onChange={(event) => updateForm('requested_start_date', event.target.value)}
            />
            <Field
              label={t('projectForm.requestedEnd')}
              name="requested_end_date"
              type="date"
              value={form.requested_end_date || ''}
              onChange={(event) => updateForm('requested_end_date', event.target.value)}
            />
            <Field
              label={t('projectForm.importantInstructions')}
              name="important_instructions"
              as="textarea"
              rows={3}
              className="sm:col-span-2"
              value={form.important_instructions}
              onChange={(event) => updateForm('important_instructions', event.target.value)}
            />
            <Field
              label={t('projectForm.internalNotes')}
              name="notes"
              as="textarea"
              rows={3}
              className="sm:col-span-2"
              value={form.notes}
              onChange={(event) => updateForm('notes', event.target.value)}
            />
          </div>
        </Section>

        <Section number="03" title={t('projectForm.sections.siteConditions')}>
          <div className="grid gap-6 sm:grid-cols-2">
            <Field
              label={t('projectForm.siteContactName')}
              name="site_contact_name"
              value={form.site_contact_name}
              onChange={(event) => updateForm('site_contact_name', event.target.value)}
            />
            <Field
              label={t('projectForm.siteContactPhone')}
              name="site_contact_phone"
              type="tel"
              value={form.site_contact_phone}
              onChange={(event) => updateForm('site_contact_phone', event.target.value)}
            />
            <Field
              label={t('projectForm.siteContactEmail')}
              name="site_contact_email"
              type="email"
              value={form.site_contact_email}
              onChange={(event) => updateForm('site_contact_email', event.target.value)}
            />
            <Field
              label={t('projectForm.preferredContact')}
              name="site_contact_preferred_method"
              as="select"
              value={form.site_contact_preferred_method}
              onChange={(event) =>
                updateForm('site_contact_preferred_method', event.target.value)
              }
            >
              <option value="">{t('projectForm.notSpecified')}</option>
              {['phone', 'text', 'email'].map((method) => (
                <option key={method} value={method}>
                  {t(`projectForm.contactMethods.${method}`)}
                </option>
              ))}
            </Field>
            <Field
              label={t('projectForm.occupancy')}
              name="occupancy_status"
              as="select"
              value={form.occupancy_status}
              onChange={(event) => updateForm('occupancy_status', event.target.value)}
            >
              {['unknown', 'occupied', 'partially_occupied', 'vacant'].map((status) => (
                <option key={status} value={status}>
                  {t(`projectForm.occupancyStatus.${status}`)}
                </option>
              ))}
            </Field>
            <Field
              label={t('projectForm.allowedWorkWindow')}
              name="allowed_work_window"
              placeholder={t('projectForm.workWindowExample')}
              value={form.allowed_work_window}
              onChange={(event) => updateForm('allowed_work_window', event.target.value)}
            />
            <Field
              label={t('projectForm.furnitureProtection')}
              name="furniture_protection"
              as="textarea"
              rows={3}
              className="sm:col-span-2"
              value={form.furniture_protection}
              onChange={(event) => updateForm('furniture_protection', event.target.value)}
            />
            <Field
              label={t('projectForm.surfaceCondition')}
              name="surface_condition"
              as="textarea"
              rows={3}
              className="sm:col-span-2"
              value={form.surface_condition}
              onChange={(event) => updateForm('surface_condition', event.target.value)}
            />
            <Field
              label={t('projectForm.repairNotes')}
              name="repair_notes"
              as="textarea"
              rows={3}
              className="sm:col-span-2"
              value={form.repair_notes}
              onChange={(event) => updateForm('repair_notes', event.target.value)}
            />
            <Field
              label={t('projectForm.accessParking')}
              name="access_parking"
              as="textarea"
              rows={3}
              className="sm:col-span-2"
              value={form.access_parking}
              onChange={(event) => updateForm('access_parking', event.target.value)}
            />
            <p className="text-xs text-muted sm:col-span-2">{t('projectForm.noAccessCodes')}</p>
            <Field
              label={t('projectForm.pets')}
              name="pets"
              as="textarea"
              rows={2}
              value={form.pets}
              onChange={(event) => updateForm('pets', event.target.value)}
            />
            <Field
              label={t('projectForm.colorNotes')}
              name="color_notes"
              as="textarea"
              rows={2}
              value={form.color_notes}
              onChange={(event) => updateForm('color_notes', event.target.value)}
            />
            <Field
              label={t('projectForm.qualityRequirements')}
              name="quality_requirements"
              as="textarea"
              rows={3}
              className="sm:col-span-2"
              value={form.quality_requirements}
              onChange={(event) => updateForm('quality_requirements', event.target.value)}
            />
          </div>
        </Section>

        <Section number="04" title={t('projectForm.sections.areas')}>
          <div className="space-y-10">
            {form.areas.map((area, areaIndex) => (
              <fieldset key={area.id ?? areaIndex} className="rounded-2xl border border-line p-4 sm:p-6">
                <legend className="px-2 text-sm font-semibold">
                  {t('projectForm.area', { number: areaIndex + 1 })}
                </legend>
                <div className="flex flex-col gap-5">
                  <div className="flex items-end gap-3">
                    <Field
                      label={t('projectForm.areaName')}
                      name={`areas.${areaIndex}.name`}
                      required={Boolean(area.scope_items.some((item) => item.description.trim()))}
                      placeholder={t('projectForm.areaExample')}
                      className="flex-1"
                      value={area.name}
                      onChange={(event) => updateArea(areaIndex, 'name', event.target.value)}
                    />
                    {form.areas.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => removeArea(areaIndex)}
                        className="px-3 text-danger hover:text-danger"
                      >
                        {t('common.remove')}
                      </Button>
                    )}
                  </div>

                  {area.scope_items.map((item, itemIndex) => (
                    <fieldset
                      key={item.id ?? itemIndex}
                      className="grid gap-5 rounded-xl border border-line bg-surface p-4 sm:grid-cols-2 sm:p-5"
                    >
                      <legend className="px-2 text-xs font-medium tracking-label text-muted uppercase">
                        {t('projectForm.scopeItem', { number: itemIndex + 1 })}
                      </legend>
                      <Field
                        label={t('projectForm.description')}
                        name={`areas.${areaIndex}.scope_items.${itemIndex}.description`}
                        required={Boolean(item.prep || item.dimensions || item.products)}
                        className="sm:col-span-2"
                        value={item.description}
                        onChange={(event) =>
                          updateScopeItem(areaIndex, itemIndex, 'description', event.target.value)
                        }
                      />
                      <Field
                        label={t('projectForm.prep')}
                        name={`areas.${areaIndex}.scope_items.${itemIndex}.prep`}
                        as="textarea"
                        rows={2}
                        value={item.prep}
                        onChange={(event) =>
                          updateScopeItem(areaIndex, itemIndex, 'prep', event.target.value)
                        }
                      />
                      <Field
                        label={t('projectForm.products')}
                        name={`areas.${areaIndex}.scope_items.${itemIndex}.products`}
                        value={item.products}
                        onChange={(event) =>
                          updateScopeItem(areaIndex, itemIndex, 'products', event.target.value)
                        }
                      />
                      <Field
                        label={t('projectForm.color')}
                        name={`areas.${areaIndex}.scope_items.${itemIndex}.color`}
                        value={item.color}
                        onChange={(event) =>
                          updateScopeItem(areaIndex, itemIndex, 'color', event.target.value)
                        }
                      />
                      <Field
                        label={t('projectForm.sheen')}
                        name={`areas.${areaIndex}.scope_items.${itemIndex}.sheen`}
                        as="select"
                        value={item.sheen}
                        onChange={(event) =>
                          updateScopeItem(areaIndex, itemIndex, 'sheen', event.target.value)
                        }
                      >
                        <option value="">{t('projectForm.notSpecified')}</option>
                        {['flat', 'eggshell', 'satin', 'semi_gloss', 'gloss'].map((sheen) => (
                          <option key={sheen} value={sheen}>
                            {t(`projectForm.sheens.${sheen}`)}
                          </option>
                        ))}
                      </Field>
                      <Field
                        label={t('projectForm.dimensions')}
                        name={`areas.${areaIndex}.scope_items.${itemIndex}.dimensions`}
                        placeholder={t('projectForm.dimensionsExample')}
                        value={item.dimensions}
                        onChange={(event) =>
                          updateScopeItem(areaIndex, itemIndex, 'dimensions', event.target.value)
                        }
                      />
                      <div className="grid grid-cols-2 gap-3">
                        <Field
                          label={t('projectForm.quantity')}
                          name={`areas.${areaIndex}.scope_items.${itemIndex}.quantity`}
                          type="number"
                          min="0"
                          step="0.01"
                          value={item.quantity}
                          onChange={(event) =>
                            updateScopeItem(areaIndex, itemIndex, 'quantity', event.target.value)
                          }
                        />
                        <Field
                          label={t('projectForm.unit')}
                          name={`areas.${areaIndex}.scope_items.${itemIndex}.unit`}
                          placeholder={t('projectForm.unitExample')}
                          value={item.unit}
                          onChange={(event) =>
                            updateScopeItem(areaIndex, itemIndex, 'unit', event.target.value)
                          }
                        />
                      </div>
                      <div className="flex flex-wrap gap-5 sm:col-span-2">
                        <label className="flex min-h-11 items-center gap-2 text-sm">
                          <input
                            type="checkbox"
                            checked={item.included}
                            onChange={(event) =>
                              updateScopeItem(areaIndex, itemIndex, 'included', event.target.checked)
                            }
                            className="size-4 accent-accent"
                          />
                          {t('projectForm.included')}
                        </label>
                        <label className="flex min-h-11 items-center gap-2 text-sm">
                          <input
                            type="checkbox"
                            checked={item.optional}
                            onChange={(event) =>
                              updateScopeItem(areaIndex, itemIndex, 'optional', event.target.checked)
                            }
                            className="size-4 accent-accent"
                          />
                          {t('projectForm.optional')}
                        </label>
                        {area.scope_items.length > 1 && (
                          <Button
                            type="button"
                            variant="ghost"
                            onClick={() => removeScopeItem(areaIndex, itemIndex)}
                            className="px-3 text-danger hover:text-danger"
                          >
                            {t('common.remove')}
                          </Button>
                        )}
                      </div>
                    </fieldset>
                  ))}

                  <div className="flex flex-wrap gap-3">
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => addScopeItem(areaIndex)}
                    >
                      {t('projectForm.addScopeItem')}
                    </Button>
                  </div>
                </div>
              </fieldset>
            ))}
            <Button
              type="button"
              variant="secondary"
              onClick={() => setForm((current) => ({ ...current, areas: [...current.areas, newArea()] }))}
            >
              {t('projectForm.addArea')}
            </Button>
          </div>
        </Section>

        <Section number="05" title={t('projectForm.sections.photos')}>
          <div className="space-y-5">
            <p className="text-sm text-muted">{t('projectForm.photosHelp')}</p>
            <label className="flex w-fit min-h-11 cursor-pointer items-center justify-center rounded-xl border border-line-strong px-4 py-2 text-sm font-medium hover:bg-surface">
              {t('projectForm.choosePhotos')}
              <input
                type="file"
                accept="image/*"
                capture="environment"
                multiple
                className="sr-only"
                onChange={(event) =>
                  setSelectedFiles((current) => [...current, ...Array.from(event.target.files ?? [])])
                }
              />
            </label>
            {selectedFiles.length > 0 && (
              <ul className="space-y-1 text-sm text-muted">
                {selectedFiles.map((file, index) => (
                  <li key={`${file.name}-${index}`}>{file.name}</li>
                ))}
              </ul>
            )}
            {project?.photos?.length > 0 && (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                {project.photos.map((photo) => (
                  <figure key={photo.id} className="overflow-hidden rounded-xl border border-line">
                    <img
                      src={photo.url}
                      alt={photo.caption || t('projectForm.photoAlt')}
                      className="aspect-square w-full object-cover"
                    />
                    <figcaption className="flex items-center justify-between gap-2 p-2 text-xs">
                      <span className="truncate">{photo.caption || t('projectForm.photoAlt')}</span>
                      <Button
                        type="button"
                        variant="ghost"
                        disabled={deletePhoto.isPending}
                        onClick={() => deletePhoto.mutate(photo.id)}
                        className="px-2 text-danger hover:text-danger"
                      >
                        {t('common.remove')}
                      </Button>
                    </figcaption>
                  </figure>
                ))}
              </div>
            )}
            {deletePhoto.isError && (
              <p role="alert" className="text-sm text-danger">
                {t('projectForm.errors.photoDelete')}
              </p>
            )}
          </div>
        </Section>

        <div className="flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:justify-end">
          <Button
            type="submit"
            name="action"
            value="save"
            variant="secondary"
            disabled={busy}
            className="w-full uppercase sm:w-auto"
          >
            {saveProject.isPending ? t('projectForm.saving') : t('projectForm.saveDraft')}
          </Button>
          <Button
            type="submit"
            name="action"
            value="submit"
            disabled={busy || (project && project.status !== 'draft')}
            className="w-full uppercase sm:w-auto"
          >
            {submitProject.isPending ? t('projectForm.submitting') : t('projectForm.submitEstimate')}
          </Button>
        </div>
      </form>
    </AppShell>
  )
}
