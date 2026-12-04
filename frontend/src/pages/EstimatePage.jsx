import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router'

import { estimates } from '../api/client.js'
import { ESTIMATES_KEY, useEstimateForProject } from '../api/useProjects.js'
import AppShell from '../components/AppShell.jsx'
import Button from '../components/Button.jsx'
import Field from '../components/Field.jsx'

const emptyLine = () => ({
  scope_item_id: null,
  description: '',
  unit_price: '0.00',
  quantity: '1',
  optional: false,
  estimated_material_cost: '0.00',
})

function estimateToDraft(estimate) {
  return {
    tier_id: estimate.tier?.id ? String(estimate.tier.id) : '',
    labor_allocation_percent: String(estimate.labor_allocation_percent),
    material_allocation_percent: String(estimate.material_allocation_percent),
    office_cost_percent: String(estimate.office_cost_percent),
    terms: estimate.terms,
    items: estimate.items.map((item) => ({
      id: item.id,
      scope_item_id: item.scope_item_id,
      description: item.description,
      unit_price: String(item.unit_price),
      quantity: String(item.quantity),
      optional: item.optional,
      estimated_material_cost: String(item.estimated_material_cost),
    })),
  }
}

function money(value) {
  return `$${value ?? '0.00'}`
}

export default function EstimatePage() {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const { projectId: rawProjectId } = useParams()
  const projectId = Number(rawProjectId)
  const estimateQuery = useEstimateForProject(projectId)
  const [draft, setDraft] = useState(null)
  const [linkUrl, setLinkUrl] = useState('')
  const [feedback, setFeedback] = useState('')
  const [failure, setFailure] = useState('')

  useEffect(() => {
    if (estimateQuery.data) setDraft(estimateToDraft(estimateQuery.data))
  }, [estimateQuery.data])

  const tiersQuery = useQuery({
    queryKey: ['quality-tiers'],
    queryFn: estimates.tiers,
  })

  const saveEstimate = useMutation({
    mutationFn: (payload) => estimates.save(estimateQuery.data.id, payload),
    onSuccess: (saved) => {
      queryClient.setQueryData([...ESTIMATES_KEY, 'project', projectId], saved)
      setDraft(estimateToDraft(saved))
      queryClient.invalidateQueries({ queryKey: ESTIMATES_KEY })
    },
  })

  const sendProposal = useMutation({
    mutationFn: async () => {
      const saved = await saveEstimate.mutateAsync(toPayload(draft))
      return estimates.send(saved.id)
    },
    onSuccess: (result) => {
      setLinkUrl(result.url)
      setFeedback(t('estimates.linkReady'))
      setFailure('')
      queryClient.invalidateQueries({ queryKey: [...ESTIMATES_KEY, 'project', projectId] })
    },
    onError: (error) => setFailure(t('estimates.sendError', { message: error.message })),
  })

  const linkMutation = useMutation({
    mutationFn: (proposalId) => estimates.newLink(proposalId),
    onSuccess: (result) => copyLink(result.url),
    onError: (error) => setFailure(t('estimates.sendError', { message: error.message })),
  })

  const emailMutation = useMutation({
    mutationFn: (proposalId) => estimates.email(proposalId),
    onSuccess: (result) => {
      setLinkUrl(result.url)
      setFeedback(t('estimates.emailSent'))
    },
    onError: (error) => setFailure(t('estimates.sendError', { message: error.message })),
  })

  const revokeMutation = useMutation({
    mutationFn: (proposalId) => estimates.revoke(proposalId),
    onSuccess: () => {
      setFeedback('')
      queryClient.invalidateQueries({ queryKey: [...ESTIMATES_KEY, 'project', projectId] })
    },
    onError: (error) => setFailure(t('estimates.sendError', { message: error.message })),
  })

  function toPayload(value) {
    return {
      tier_id: value.tier_id ? Number(value.tier_id) : null,
      labor_allocation_percent: value.labor_allocation_percent || '0',
      material_allocation_percent: value.material_allocation_percent || '0',
      office_cost_percent: value.office_cost_percent || '0',
      terms: value.terms,
      items: value.items.map((item) => ({
        id: item.id,
        scope_item_id: item.scope_item_id,
        description: item.description,
        unit_price: item.unit_price,
        quantity: item.quantity,
        optional: item.optional,
        estimated_material_cost: item.estimated_material_cost,
      })),
    }
  }

  function updateLine(index, name, value) {
    setDraft((current) => ({
      ...current,
      items: current.items.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [name]: value } : item,
      ),
    }))
  }

  async function copyLink(url) {
    setLinkUrl(url)
    try {
      await navigator.clipboard.writeText(url)
      setFeedback(t('estimates.linkCopied'))
    } catch {
      setFeedback(t('estimates.clipboardError'))
    }
  }

  function save() {
    setFailure('')
    setFeedback('')
    saveEstimate.mutate(toPayload(draft), {
      onError: (error) => setFailure(t('estimates.saveError', { message: error.message })),
      onSuccess: () => setFeedback(t('estimates.saved')),
    })
  }

  if (estimateQuery.isPending || !draft) {
    return (
      <AppShell title={t('estimates.editorTitle')} active="estimates">
        <p role="status" className="text-sm text-muted">{t('estimates.loadingEstimate')}</p>
      </AppShell>
    )
  }
  if (estimateQuery.isError) {
    return (
      <AppShell title={t('estimates.editorTitle')} active="estimates">
        <p role="alert" className="rounded-xl border border-danger bg-white p-4 text-sm text-danger">
          {t('estimates.loadEstimateError')}
        </p>
      </AppShell>
    )
  }

  const estimate = estimateQuery.data
  const isClosed = ['approved', 'cancelled'].includes(estimate.project_status)
  const busy = saveEstimate.isPending || sendProposal.isPending
  const tiers = tiersQuery.data ?? []

  return (
    <AppShell title={t('estimates.editorTitle')} active="estimates">
      <div className="space-y-6">
        <Link to="/estimates" className="inline-flex min-h-11 items-center text-sm underline underline-offset-4">
          {t('estimates.backToQueue')}
        </Link>
        <header className="rounded-2xl border border-line bg-white p-6 shadow-sm">
          <p className="text-xs tracking-label text-muted uppercase">
            {t(`projects.status.${estimate.project_status}`)}
          </p>
          <h1 className="mt-2 text-2xl font-semibold">{estimate.project_title}</h1>
        </header>

        {failure && (
          <p role="alert" className="rounded-xl border border-danger bg-white p-4 text-sm text-danger">
            {failure}
          </p>
        )}
        {feedback && (
          <p role="status" className="rounded-xl border border-line bg-white p-4 text-sm">
            {feedback}
          </p>
        )}

        <section className="space-y-5 rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-lg font-semibold">{t('estimates.qualityTier')}</h2>
          {tiersQuery.isError && (
            <p role="alert" className="text-sm text-danger">{t('estimates.loadEstimateError')}</p>
          )}
          <Field
            label={t('estimates.qualityTier')}
            name="tier_id"
            as="select"
            disabled={isClosed}
            value={draft.tier_id}
            onChange={(event) => setDraft((current) => ({ ...current, tier_id: event.target.value }))}
          >
            <option value="">{t('estimates.chooseTier')}</option>
            {tiers.map((tier) => (
              <option key={tier.id} value={tier.id}>
                {tier.name} — {tier.description}
              </option>
            ))}
          </Field>
          <Field
            label={t('estimates.laborAllocation')}
            name="labor_allocation_percent"
            type="number"
            min="0"
            max="100"
            step="0.01"
            disabled={isClosed}
            value={draft.labor_allocation_percent}
            onChange={(event) =>
              setDraft((current) => ({ ...current, labor_allocation_percent: event.target.value }))
            }
          />
          <Field
            label={t('estimates.materialAllocation')}
            name="material_allocation_percent"
            type="number"
            min="0"
            max="100"
            step="0.01"
            disabled={isClosed}
            value={draft.material_allocation_percent}
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                material_allocation_percent: event.target.value,
              }))
            }
          />
          <Field
            label={t('estimates.officeCost')}
            name="office_cost_percent"
            type="number"
            min="0"
            max="100"
            step="0.01"
            disabled={isClosed}
            value={draft.office_cost_percent}
            onChange={(event) =>
              setDraft((current) => ({ ...current, office_cost_percent: event.target.value }))
            }
          />
          <p className="text-sm text-muted">{t('estimates.allocationHelp')}</p>
          <Field
            label={t('estimates.terms')}
            name="terms"
            as="textarea"
            rows={4}
            disabled={isClosed}
            value={draft.terms}
            onChange={(event) => setDraft((current) => ({ ...current, terms: event.target.value }))}
          />
        </section>

        <section className="space-y-5 rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">{t('estimates.lineItems')}</h2>
            {!isClosed && (
              <Button
                type="button"
                variant="secondary"
                onClick={() => setDraft((current) => ({ ...current, items: [...current.items, emptyLine()] }))}
              >
                {t('estimates.addLine')}
              </Button>
            )}
          </div>
          {draft.items.length === 0 && (
            <p className="text-sm text-muted">{t('estimates.addLine')}</p>
          )}
          <div className="space-y-4">
            {draft.items.map((item, index) => (
              <fieldset key={item.id ?? `new-${index}`} className="grid gap-4 rounded-xl border border-line p-4 sm:grid-cols-2">
                <legend className="px-2 text-xs font-medium tracking-label text-muted uppercase">
                  {item.area_name || `${t('estimates.lineItems')} ${index + 1}`}
                </legend>
                <Field
                  label={t('estimates.description')}
                  name={`items.${index}.description`}
                  required
                  className="sm:col-span-2"
                  disabled={isClosed}
                  value={item.description}
                  onChange={(event) => updateLine(index, 'description', event.target.value)}
                />
                <Field
                  label={t('estimates.unitPrice')}
                  name={`items.${index}.unit_price`}
                  type="number"
                  min="0"
                  step="0.01"
                  disabled={isClosed}
                  value={item.unit_price}
                  onChange={(event) => updateLine(index, 'unit_price', event.target.value)}
                />
                <Field
                  label={t('estimates.quantity')}
                  name={`items.${index}.quantity`}
                  type="number"
                  min="0.01"
                  step="0.01"
                  disabled={isClosed}
                  value={item.quantity}
                  onChange={(event) => updateLine(index, 'quantity', event.target.value)}
                />
                <label className="flex min-h-11 items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={item.optional}
                    disabled={isClosed}
                    onChange={(event) => updateLine(index, 'optional', event.target.checked)}
                    className="size-4 accent-accent"
                  />
                  {t('estimates.optional')}
                </label>
                {!isClosed && (
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() =>
                      setDraft((current) => ({
                        ...current,
                        items: current.items.filter((_, itemIndex) => itemIndex !== index),
                      }))
                    }
                    className="w-fit px-3 text-danger hover:text-danger"
                  >
                    {t('estimates.removeLine')}
                  </Button>
                )}
              </fieldset>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-lg font-semibold">{t('estimates.totals')}</h2>
          <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
            {[
              ['baseTotal', estimate.totals.base_total],
              ['optionalTotal', estimate.totals.optional_total],
              ['contractTotal', estimate.totals.contract_total],
              ['estimatedLabor', estimate.totals.estimated_labor],
              ['estimatedMaterial', estimate.totals.estimated_material],
              ['estimatedOfficeCost', estimate.totals.estimated_office_cost],
              ['estimatedMargin', estimate.totals.estimated_margin],
            ].map(([key, value]) => (
              <div key={key} className="rounded-xl bg-surface p-4">
                <dt className="text-muted">{t(`estimates.${key}`)}</dt>
                <dd className="mt-2 text-lg font-semibold tabular-nums">{money(value)}</dd>
              </div>
            ))}
          </dl>
        </section>

        {estimate.proposals.length > 0 && (
          <section className="rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-lg font-semibold">{t('estimates.proposals')}</h2>
            <ul className="mt-4 divide-y divide-line">
              {estimate.proposals.map((proposal) => (
                <li key={proposal.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                  <div>
                    <p className="font-medium">{t('estimates.version', { number: proposal.version })}</p>
                    <p className="mt-1 text-sm text-muted">
                      {t(`estimates.proposalStatus.${proposal.status}`)}
                      {proposal.approval ? ` · ${proposal.approval.signer_name}` : ''}
                    </p>
                  </div>
                  {proposal.status === 'sent' && (
                    <div className="flex flex-wrap gap-2">
                      <Button type="button" variant="secondary" onClick={() => linkMutation.mutate(proposal.id)}>
                        {t('estimates.copyLink')}
                      </Button>
                      <Button type="button" variant="secondary" onClick={() => emailMutation.mutate(proposal.id)}>
                        {t('estimates.email')}
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => {
                          if (window.confirm(t('estimates.revokeConfirm'))) {
                            revokeMutation.mutate(proposal.id)
                          }
                        }}
                        className="text-danger hover:text-danger"
                      >
                        {t('estimates.revoke')}
                      </Button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}

        {linkUrl && (
          <section className="rounded-2xl border border-line bg-white p-5 shadow-sm">
            <h2 className="font-semibold">{t('estimates.linkReady')}</h2>
            <p className="mt-3 break-all rounded-xl bg-surface p-3 text-sm">{linkUrl}</p>
            <Button type="button" variant="secondary" className="mt-3" onClick={() => copyLink(linkUrl)}>
              {t('estimates.copyLink')}
            </Button>
          </section>
        )}

        {!isClosed && (
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="secondary"
              disabled={busy}
              onClick={save}
              className="uppercase"
            >
              {saveEstimate.isPending ? t('estimates.saving') : t('estimates.save')}
            </Button>
            <Button
              type="button"
              disabled={busy}
              onClick={() => {
                setFailure('')
                sendProposal.mutate()
              }}
              className="uppercase"
            >
              {sendProposal.isPending ? t('estimates.sending') : t('estimates.send')}
            </Button>
          </div>
        )}
      </div>
    </AppShell>
  )
}
