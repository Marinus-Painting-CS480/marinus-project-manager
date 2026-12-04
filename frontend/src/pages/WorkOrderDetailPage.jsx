import { useEffect, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Link, useLocation, useParams } from 'react-router'

import { useCurrentUser, isOffice } from '../api/useAuth.js'
import { workOrders } from '../api/client.js'
import { WORK_ORDERS_KEY, useCrew, useWorkOrder } from '../api/useProjects.js'
import AppShell from '../components/AppShell.jsx'
import Button from '../components/Button.jsx'
import Field from '../components/Field.jsx'

const STATUSES = ['awaiting_assignment', 'scheduled', 'in_progress', 'completed']

function Info({ label, value }) {
  if (value === null || value === undefined || value === '') return null
  return (
    <div>
      <dt className="text-xs tracking-label text-muted uppercase">{label}</dt>
      <dd className="mt-1 whitespace-pre-line text-sm">{value}</dd>
    </div>
  )
}

function money(value) {
  return `$${value ?? '0.00'}`
}

export default function WorkOrderDetailPage() {
  const { t, i18n } = useTranslation()
  const { workOrderId: rawId } = useParams()
  const { hash } = useLocation()
  const id = Number(rawId)
  const queryClient = useQueryClient()
  const { data: user } = useCurrentUser()
  const officeUser = isOffice(user)
  const query = useWorkOrder(id)
  const crewQuery = useCrew(officeUser)
  const [schedule, setSchedule] = useState(null)
  const [assignments, setAssignments] = useState([])
  const [note, setNote] = useState('')
  const [customerUrl, setCustomerUrl] = useState('')
  const [actionError, setActionError] = useState('')
  const [feedback, setFeedback] = useState('')

  useEffect(() => {
    if (query.data) {
      setSchedule({
        status: query.data.status,
        start_date: query.data.schedule.start_date ?? '',
        arrival_time: query.data.schedule.arrival_time?.slice(0, 5) ?? '',
        estimated_working_days: query.data.schedule.estimated_working_days ?? '',
        allowed_work_window: query.data.schedule.allowed_work_window ?? '',
        completion_deadline: query.data.schedule.completion_deadline ?? '',
      })
      setAssignments(
        (query.data.assignments ?? []).map((assignment) => ({
          user_id: String(assignment.user_id),
          is_person_in_charge: assignment.is_person_in_charge,
          labor_budget: assignment.labor_budget ?? '',
          estimated_hours: assignment.estimated_hours ?? '',
        })),
      )
    }
  }, [query.data])

  useEffect(() => {
    if (hash === '#crew-assignment' && officeUser && query.data?.assignments) {
      document.getElementById('crew-assignment')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      })
    }
  }, [hash, officeUser, query.data])

  const refresh = (data) => {
    queryClient.setQueryData([...WORK_ORDERS_KEY, 'detail', id], data)
    queryClient.invalidateQueries({ queryKey: WORK_ORDERS_KEY })
  }

  const saveSchedule = useMutation({
    mutationFn: (payload) => workOrders.updateSchedule(id, payload),
    onSuccess: (data) => {
      refresh(data)
      setFeedback(t('workOrderDetail.scheduleSaved'))
      setActionError('')
    },
    onError: (error) =>
      setActionError(t('workOrderDetail.scheduleError', { message: error.message })),
  })

  const saveAssignments = useMutation({
    mutationFn: (payload) => workOrders.setCrew(id, payload),
    onSuccess: (data) => {
      refresh(data)
      setFeedback(t('workOrderDetail.assignmentsSaved'))
      setActionError('')
    },
    onError: (error) =>
      setActionError(t('workOrderDetail.assignmentError', { message: error.message })),
  })

  const addNote = useMutation({
    mutationFn: (value) => workOrders.addNote(id, value),
    onSuccess: (data) => {
      refresh(data)
      setNote('')
      setFeedback(t('workOrderDetail.noteSaved'))
      setActionError('')
    },
    onError: () => setActionError(t('workOrderDetail.noteError')),
  })

  const makeCustomerLink = useMutation({
    mutationFn: () => workOrders.newCustomerLink(id),
    onSuccess: (data) => {
      setCustomerUrl(data.url)
      setFeedback(t('workOrderDetail.linkReady'))
      setActionError('')
    },
    onError: (error) => setActionError(error.message),
  })

  async function copyCustomerLink() {
    try {
      await navigator.clipboard.writeText(customerUrl)
      setFeedback(t('workOrderDetail.linkCopied'))
    } catch {
      setFeedback(t('workOrderDetail.clipboardError'))
    }
  }

  function submitSchedule(event) {
    event.preventDefault()
    setActionError('')
    setFeedback('')
    saveSchedule.mutate({
      ...schedule,
      start_date: schedule.start_date || null,
      arrival_time: schedule.arrival_time || null,
      estimated_working_days: schedule.estimated_working_days || null,
      completion_deadline: schedule.completion_deadline || null,
    })
  }

  function submitAssignments(event) {
    event.preventDefault()
    setActionError('')
    setFeedback('')
    saveAssignments.mutate(
      assignments.map((assignment) => ({
        ...assignment,
        user_id: Number(assignment.user_id),
        labor_budget: assignment.labor_budget === '' ? null : assignment.labor_budget,
        estimated_hours: assignment.estimated_hours === '' ? null : assignment.estimated_hours,
      })),
    )
  }

  function addCrewMember() {
    const available = crewQuery.data?.find(
      (member) => !assignments.some((assignment) => assignment.user_id === String(member.id)),
    )
    if (available) {
      setAssignments((current) => [
        ...current,
        {
          user_id: String(available.id),
          is_person_in_charge: current.length === 0,
          labor_budget: '',
          estimated_hours: '',
        },
      ])
    }
  }

  if (query.isPending) {
    return (
      <AppShell title={t('pages.workOrders')} active="workOrders">
        <p role="status" className="text-sm text-muted">
          {t('common.loading')}
        </p>
      </AppShell>
    )
  }
  if (query.isError || !query.data) {
    return (
      <AppShell title={t('pages.workOrders')} active="workOrders">
        <p
          role="alert"
          className="rounded-xl border border-danger bg-white p-4 text-sm text-danger"
        >
          {t('workOrderDetail.loadError')}
        </p>
      </AppShell>
    )
  }

  const workOrder = query.data
  const siteSurvey = workOrder.site_survey

  return (
    <AppShell title={t('workOrderDetail.title', { id })} active="workOrders">
      <div className="space-y-6">
        <Link
          to="/work-orders"
          className="inline-flex min-h-11 items-center text-sm underline underline-offset-4"
        >
          {t('workOrderDetail.back')}
        </Link>

        <header className="rounded-2xl border border-line bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs tracking-label text-muted uppercase">
                {t(`workOrders.status.${workOrder.status}`)}
              </p>
              <h1 className="mt-2 text-2xl font-semibold">{workOrder.project.title}</h1>
              <p className="mt-2 text-sm text-muted">
                {workOrder.project.customer_name} · {workOrder.project.site_address}
              </p>
            </div>
            {workOrder.my_assignment?.is_person_in_charge && (
              <span className="rounded-full border border-line px-3 py-1 text-xs">
                {t('workOrderDetail.personInCharge')}
              </span>
            )}
          </div>
        </header>

        {actionError && (
          <p
            role="alert"
            className="rounded-xl border border-danger bg-white p-4 text-sm text-danger"
          >
            {actionError}
          </p>
        )}
        {feedback && (
          <p role="status" className="rounded-xl border border-line bg-white p-4 text-sm">
            {feedback}
          </p>
        )}
        {workOrder.warnings.length > 0 && (
          <ul className="rounded-xl border border-warning bg-white p-4 text-sm">
            {workOrder.warnings.map((warning) => (
              <li key={warning}>{t(`workOrderDetail.warnings.${warning}`)}</li>
            ))}
          </ul>
        )}

        {workOrder.my_assignment?.labor_amount != null && (
          <section className="rounded-2xl border border-line bg-white p-5 shadow-sm">
            <h2 className="text-lg font-semibold">{t('workOrderDetail.laborAmount')}</h2>
            <p className="mt-2 text-2xl font-semibold tabular-nums">
              {money(workOrder.my_assignment.labor_amount)}
            </p>
            <p className="mt-1 text-sm text-muted">{t('workOrderDetail.laborAmountHelp')}</p>
          </section>
        )}

        {workOrder.important_instructions && (
          <section className="rounded-2xl border border-line bg-white p-5 shadow-sm">
            <h2 className="font-semibold">{t('workOrderDetail.instructions')}</h2>
            <p className="mt-2 whitespace-pre-line text-sm">{workOrder.important_instructions}</p>
          </section>
        )}

        <section className="rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-lg font-semibold">{t('workOrderDetail.siteSurvey')}</h2>
          <dl className="mt-4 grid gap-5 sm:grid-cols-2">
            <Info label={t('workOrderDetail.contact')} value={siteSurvey.site_contact_name} />
            <Info label={t('workOrderDetail.contactPhone')} value={siteSurvey.site_contact_phone} />
            <Info label={t('workOrderDetail.contactEmail')} value={siteSurvey.site_contact_email} />
            <Info
              label={t('workOrderDetail.preferredContact')}
              value={
                siteSurvey.site_contact_preferred_method
                  ? t(`projectForm.contactMethods.${siteSurvey.site_contact_preferred_method}`)
                  : ''
              }
            />
            <Info
              label={t('workOrderDetail.occupancy')}
              value={t(`projectForm.occupancyStatus.${siteSurvey.occupancy_status}`)}
            />
            <Info label={t('workOrderDetail.workWindow')} value={siteSurvey.allowed_work_window} />
            <Info label={t('workOrderDetail.protection')} value={siteSurvey.furniture_protection} />
            <Info label={t('workOrderDetail.surface')} value={siteSurvey.surface_condition} />
            <Info label={t('workOrderDetail.repairs')} value={siteSurvey.repair_notes} />
            <Info label={t('workOrderDetail.access')} value={siteSurvey.access_parking} />
            <Info label={t('workOrderDetail.pets')} value={siteSurvey.pets} />
            <Info label={t('workOrderDetail.colors')} value={siteSurvey.color_notes} />
            <Info
              label={t('workOrderDetail.qualityRequirements')}
              value={siteSurvey.quality_requirements}
            />
          </dl>
        </section>

        <section className="rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-lg font-semibold">{t('workOrderDetail.scope')}</h2>
          <p className="mt-1 text-sm text-muted">
            {workOrder.tier.name} · {workOrder.tier.description}
          </p>
          <div className="mt-4 space-y-4">
            {workOrder.scope.map((area) => (
              <article key={area.area} className="rounded-xl border border-line p-4">
                <h3 className="font-semibold">{area.area}</h3>
                <ul className="mt-3 divide-y divide-line">
                  {area.items.map((item, index) => (
                    <li key={`${area.area}-${index}`} className="py-3">
                      <div className="flex flex-wrap justify-between gap-3">
                        <p className="font-medium">{item.description}</p>
                        {item.line_total && <p className="font-medium">{money(item.line_total)}</p>}
                      </div>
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
                  <li key={`${item.area}-${index}`}>
                    {item.area}: {item.description}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-lg font-semibold">{t('workOrderDetail.photos')}</h2>
          {workOrder.photos.length ? (
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {workOrder.photos.map((photo) => (
                <figure key={photo.id}>
                  <img
                    src={photo.url}
                    alt={photo.caption || photo.area}
                    className="aspect-square w-full rounded-xl object-cover"
                  />
                  <figcaption className="mt-1 text-xs text-muted">
                    {photo.area} · {photo.caption}
                  </figcaption>
                </figure>
              ))}
            </div>
          ) : (
            <p className="mt-2 text-sm text-muted">{t('workOrderDetail.noPhotos')}</p>
          )}
        </section>

        <section className="rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-lg font-semibold">{t('workOrderDetail.schedule')}</h2>
          <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
            <Info
              label={t('workOrderDetail.start')}
              value={
                workOrder.schedule.start_date
                  ? new Intl.DateTimeFormat(i18n.language, {
                      dateStyle: 'medium',
                      timeZone: 'UTC',
                    }).format(new Date(`${workOrder.schedule.start_date}T00:00:00Z`))
                  : t('projects.noDueDate')
              }
            />
            <Info
              label={t('workOrderDetail.arrival')}
              value={workOrder.schedule.arrival_time?.slice(0, 5)}
            />
            <Info
              label={t('workOrderDetail.days')}
              value={workOrder.schedule.estimated_working_days}
            />
            <Info
              label={t('workOrderDetail.deadline')}
              value={
                workOrder.schedule.completion_deadline
                  ? new Intl.DateTimeFormat(i18n.language, {
                      dateStyle: 'medium',
                      timeZone: 'UTC',
                    }).format(new Date(`${workOrder.schedule.completion_deadline}T00:00:00Z`))
                  : ''
              }
            />
            <Info
              label={t('workOrderDetail.workWindow')}
              value={workOrder.schedule.allowed_work_window}
            />
          </dl>
          {officeUser && (
            <form
              onSubmit={submitSchedule}
              className="mt-6 grid gap-4 border-t border-line pt-5 sm:grid-cols-2"
            >
              <Field
                label={t('workOrderDetail.status')}
                name="status"
                as="select"
                value={schedule?.status ?? workOrder.status}
                onChange={(event) =>
                  setSchedule((current) => ({ ...current, status: event.target.value }))
                }
              >
                {STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {t(`workOrders.status.${status}`)}
                  </option>
                ))}
              </Field>
              <Field
                label={t('workOrderDetail.start')}
                name="start_date"
                type="date"
                value={schedule?.start_date ?? ''}
                onChange={(event) =>
                  setSchedule((current) => ({ ...current, start_date: event.target.value }))
                }
              />
              <Field
                label={t('workOrderDetail.arrival')}
                name="arrival_time"
                type="time"
                value={schedule?.arrival_time ?? ''}
                onChange={(event) =>
                  setSchedule((current) => ({ ...current, arrival_time: event.target.value }))
                }
              />
              <Field
                label={t('workOrderDetail.days')}
                name="estimated_working_days"
                type="number"
                min="0"
                max="365"
                value={schedule?.estimated_working_days ?? ''}
                onChange={(event) =>
                  setSchedule((current) => ({
                    ...current,
                    estimated_working_days: event.target.value,
                  }))
                }
              />
              <Field
                label={t('workOrderDetail.deadline')}
                name="completion_deadline"
                type="date"
                value={schedule?.completion_deadline ?? ''}
                onChange={(event) =>
                  setSchedule((current) => ({
                    ...current,
                    completion_deadline: event.target.value,
                  }))
                }
              />
              <Field
                label={t('workOrderDetail.workWindow')}
                name="allowed_work_window"
                value={schedule?.allowed_work_window ?? ''}
                onChange={(event) =>
                  setSchedule((current) => ({
                    ...current,
                    allowed_work_window: event.target.value,
                  }))
                }
              />
              <Button
                type="submit"
                disabled={saveSchedule.isPending}
                className="sm:col-span-2 sm:justify-self-start"
              >
                {saveSchedule.isPending
                  ? t('workOrderDetail.saving')
                  : t('workOrderDetail.saveSchedule')}
              </Button>
            </form>
          )}
        </section>

        {officeUser && workOrder.assignments && (
          <form
            id="crew-assignment"
            onSubmit={submitAssignments}
            className="scroll-mt-24 space-y-4 rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold">{t('workOrderDetail.assignments')}</h2>
              <Button
                type="button"
                variant="secondary"
                disabled={
                  crewQuery.isPending ||
                  !crewQuery.data?.some(
                    (member) =>
                      !assignments.some((assignment) => assignment.user_id === String(member.id)),
                  )
                }
                onClick={addCrewMember}
              >
                {t('workOrderDetail.addWorker')}
              </Button>
            </div>
            {crewQuery.isError && (
              <p role="alert" className="text-sm text-danger">
                {t('workOrderDetail.assignmentError', { message: crewQuery.error.message })}
              </p>
            )}
            {assignments.length === 0 && (
              <p className="text-sm text-muted">{t('workOrderDetail.noCrew')}</p>
            )}
            {assignments.map((assignment, index) => {
              const member = crewQuery.data?.find(
                (person) => String(person.id) === assignment.user_id,
              )
              return (
                <fieldset
                  key={assignment.user_id}
                  className="grid gap-4 rounded-xl border border-line p-4 sm:grid-cols-2"
                >
                  <legend className="px-2 text-sm font-medium">
                    {member?.name ?? t('workOrderDetail.chooseWorker')}
                  </legend>
                  <Field
                    label={t('workOrderDetail.chooseWorker')}
                    name={`assignments.${index}.user_id`}
                    as="select"
                    value={assignment.user_id}
                    onChange={(event) =>
                      setAssignments((current) =>
                        current.map((item, i) =>
                          i === index ? { ...item, user_id: event.target.value } : item,
                        ),
                      )
                    }
                  >
                    {crewQuery.data
                      ?.filter(
                        (person) =>
                          person.id === Number(assignment.user_id) ||
                          !assignments.some(
                            (other, otherIndex) =>
                              otherIndex !== index && other.user_id === String(person.id),
                          ),
                      )
                      .map((person) => (
                        <option key={person.id} value={person.id}>
                          {person.name} · {t(`roles.${person.role}`)}
                        </option>
                      ))}
                  </Field>
                  <label className="flex min-h-11 items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={assignment.is_person_in_charge}
                      onChange={(event) =>
                        setAssignments((current) =>
                          current.map((item, i) => ({
                            ...item,
                            is_person_in_charge:
                              i === index
                                ? event.target.checked
                                : event.target.checked
                                  ? false
                                  : item.is_person_in_charge,
                          })),
                        )
                      }
                      className="size-4 accent-accent"
                    />
                    {t('workOrderDetail.personInCharge')}
                  </label>
                  {member?.role === 'subcontractor' && (
                    <>
                      <Field
                        label={t('workOrderDetail.laborBudget')}
                        name={`assignments.${index}.labor_budget`}
                        type="number"
                        min="0"
                        step="0.01"
                        value={assignment.labor_budget}
                        onChange={(event) =>
                          setAssignments((current) =>
                            current.map((item, i) =>
                              i === index ? { ...item, labor_budget: event.target.value } : item,
                            ),
                          )
                        }
                      />
                      <Field
                        label={t('workOrderDetail.hours')}
                        name={`assignments.${index}.estimated_hours`}
                        type="number"
                        min="0"
                        step="0.01"
                        value={assignment.estimated_hours}
                        onChange={(event) =>
                          setAssignments((current) =>
                            current.map((item, i) =>
                              i === index ? { ...item, estimated_hours: event.target.value } : item,
                            ),
                          )
                        }
                      />
                    </>
                  )}
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() =>
                      setAssignments((current) => current.filter((_, i) => i !== index))
                    }
                    className="w-fit px-3 text-danger hover:text-danger"
                  >
                    {t('common.remove')}
                  </Button>
                </fieldset>
              )
            })}
            <Button type="submit" disabled={saveAssignments.isPending}>
              {saveAssignments.isPending
                ? t('workOrderDetail.saving')
                : t('workOrderDetail.assign')}
            </Button>
          </form>
        )}

        {workOrder.crew.length > 0 && (
          <section className="rounded-2xl border border-line bg-white p-5 shadow-sm">
            <h2 className="text-lg font-semibold">{t('workOrderDetail.crew')}</h2>
            <p className="mt-3 text-sm">{workOrder.crew.map((member) => member.name).join(', ')}</p>
          </section>
        )}

        {workOrder.financials && (
          <section className="rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-lg font-semibold">{t('workOrderDetail.financials')}</h2>
            <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
              <Info
                label={t('workOrderDetail.contractAmount')}
                value={money(workOrder.financials.contract_amount)}
              />
              <Info
                label={t('workOrderDetail.estimatedLaborShare', {
                  percent: workOrder.financials.labor_allocation_percent,
                })}
                value={money(workOrder.financials.estimated_labor)}
              />
              <Info
                label={t('workOrderDetail.estimatedMaterialShare', {
                  percent: workOrder.financials.material_allocation_percent,
                })}
                value={money(workOrder.financials.estimated_material)}
              />
              <Info
                label={t('workOrderDetail.estimatedOfficeShare', {
                  percent: workOrder.financials.office_cost_percent,
                })}
                value={money(workOrder.financials.estimated_office_cost)}
              />
              <Info
                label={t('workOrderDetail.estimatedMargin')}
                value={money(workOrder.financials.estimated_margin)}
              />
            </dl>
          </section>
        )}

        <section className="rounded-2xl border border-line bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold">{t('workOrderDetail.changeNotes')}</h2>
          {workOrder.change_notes.length === 0 ? (
            <p className="mt-2 text-sm text-muted">{t('common.notAvailable')}</p>
          ) : (
            <ul className="mt-3 divide-y divide-line">
              {workOrder.change_notes.map((change, index) => (
                <li key={`${change.created_at}-${index}`} className="py-3">
                  <p className="whitespace-pre-line text-sm">{change.note}</p>
                  <p className="mt-1 text-xs text-muted">
                    {change.author_name} ·{' '}
                    {new Intl.DateTimeFormat(i18n.language, {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    }).format(new Date(change.created_at))}
                  </p>
                </li>
              ))}
            </ul>
          )}
          {officeUser && (
            <form
              onSubmit={(event) => {
                event.preventDefault()
                if (!note.trim()) {
                  setActionError(t('workOrderDetail.noteRequired'))
                  return
                }
                addNote.mutate(note.trim())
              }}
              className="mt-5 space-y-3 border-t border-line pt-5"
            >
              <Field
                label={t('workOrderDetail.newNote')}
                name="note"
                as="textarea"
                rows={3}
                value={note}
                onChange={(event) => setNote(event.target.value)}
              />
              <Button type="submit" disabled={addNote.isPending}>
                {addNote.isPending ? t('workOrderDetail.saving') : t('workOrderDetail.addNote')}
              </Button>
            </form>
          )}
        </section>

        {officeUser && (
          <section className="rounded-2xl border border-line bg-white p-5 shadow-sm">
            <h2 className="font-semibold">{t('workOrderDetail.customerLink')}</h2>
            <p className="mt-1 text-sm text-muted">{t('workOrderDetail.linkWarning')}</p>
            <Button
              type="button"
              variant="secondary"
              disabled={makeCustomerLink.isPending}
              onClick={() => {
                if (window.confirm(t('workOrderDetail.linkConfirm'))) makeCustomerLink.mutate()
              }}
              className="mt-4"
            >
              {t('workOrderDetail.customerLink')}
            </Button>
            {customerUrl && (
              <div className="mt-4">
                <p className="break-all rounded-xl bg-surface p-3 text-sm">{customerUrl}</p>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={copyCustomerLink}
                  className="mt-3"
                >
                  {t('workOrderDetail.copyLink')}
                </Button>
              </div>
            )}
          </section>
        )}
      </div>
    </AppShell>
  )
}
