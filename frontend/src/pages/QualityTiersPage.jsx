import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Navigate } from 'react-router'

import { estimates } from '../api/client.js'
import { isOwner, useCurrentUser } from '../api/useAuth.js'
import AppShell from '../components/AppShell.jsx'
import Button from '../components/Button.jsx'
import Field from '../components/Field.jsx'

const emptyTier = { name: '', description: '', active: true }
const TIERS_KEY = ['quality-tiers']

function TierEditor({ tier, draft, onChange, onSave, busy, t }) {
  const values = draft ?? tier
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        onSave(tier.id, values)
      }}
      className="space-y-4 rounded-2xl border border-line bg-white p-5 shadow-sm"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-semibold">{tier.name}</h2>
          <p className="mt-1 text-xs text-muted">{t('qualityTiers.version', { number: tier.version })}</p>
        </div>
        <span className="rounded-full border border-line px-3 py-1 text-xs">
          {tier.active ? t('qualityTiers.active') : t('qualityTiers.inactive')}
        </span>
      </div>
      <Field
        label={t('qualityTiers.name')}
        name={`tier-${tier.id}-name`}
        required
        maxLength={80}
        value={values.name}
        onChange={(event) => onChange(tier.id, 'name', event.target.value)}
      />
      <Field
        label={t('qualityTiers.description')}
        name={`tier-${tier.id}-description`}
        as="textarea"
        rows={4}
        required
        value={values.description}
        onChange={(event) => onChange(tier.id, 'description', event.target.value)}
      />
      <label className="flex min-h-11 items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={values.active}
          onChange={(event) => onChange(tier.id, 'active', event.target.checked)}
          className="size-4 accent-accent"
        />
        {t('qualityTiers.activeForEstimates')}
      </label>
      <Button type="submit" disabled={busy}>
        {busy ? t('qualityTiers.saving') : t('qualityTiers.save')}
      </Button>
    </form>
  )
}

export default function QualityTiersPage() {
  const { t } = useTranslation()
  const { data: currentUser } = useCurrentUser()
  const queryClient = useQueryClient()
  const [newTier, setNewTier] = useState(emptyTier)
  const [drafts, setDrafts] = useState({})
  const [feedback, setFeedback] = useState('')
  const query = useQuery({
    queryKey: [...TIERS_KEY, 'manage'],
    queryFn: estimates.manageTiers,
    enabled: isOwner(currentUser),
  })

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: TIERS_KEY })
    setFeedback(t('qualityTiers.saved'))
  }

  const create = useMutation({
    mutationFn: estimates.createTier,
    onSuccess: () => {
      setNewTier(emptyTier)
      refresh()
    },
  })

  const update = useMutation({
    mutationFn: ({ id, payload }) => estimates.updateTier(id, payload),
    onSuccess: (tier) => {
      setDrafts((current) => {
        const next = { ...current }
        delete next[tier.id]
        return next
      })
      refresh()
    },
  })

  if (!isOwner(currentUser)) return <Navigate to="/dashboard" replace />

  return (
    <AppShell title={t('pages.qualityTiers')} active="qualityTiers">
      <div className="space-y-6">
        <header>
          <h1 className="text-2xl font-semibold">{t('qualityTiers.title')}</h1>
          <p className="mt-2 text-sm text-muted">{t('qualityTiers.subtitle')}</p>
        </header>

        <p className="rounded-xl border border-line bg-white p-4 text-sm text-muted">
          {t('qualityTiers.approvedWording')}
        </p>

        {feedback && <p role="status" className="text-sm">{feedback}</p>}
        {(query.isError || create.isError || update.isError) && (
          <p role="alert" className="rounded-xl border border-danger bg-white p-4 text-sm text-danger">
            {t('qualityTiers.error')}
          </p>
        )}

        {query.isPending ? (
          <p role="status" className="text-sm text-muted">{t('qualityTiers.loading')}</p>
        ) : query.isError ? null : query.data?.length ? (
          <div className="grid gap-4 lg:grid-cols-2">
            {query.data.map((tier) => (
              <TierEditor
                key={tier.id}
                tier={tier}
                draft={drafts[tier.id]}
                busy={update.isPending && update.variables?.id === tier.id}
                t={t}
                onChange={(id, name, value) =>
                  setDrafts((current) => ({
                    ...current,
                    [id]: { ...(current[id] ?? query.data.find((item) => item.id === id)), [name]: value },
                  }))
                }
                onSave={(id, payload) => update.mutate({ id, payload })}
              />
            ))}
          </div>
        ) : (
          <p className="rounded-2xl border border-line bg-white p-5 text-sm text-muted">
            {t('qualityTiers.empty')}
          </p>
        )}

        <form
          onSubmit={(event) => {
            event.preventDefault()
            create.mutate(newTier)
          }}
          className="space-y-4 rounded-2xl border border-line bg-white p-5 shadow-sm"
        >
          <h2 className="text-lg font-semibold">{t('qualityTiers.add')}</h2>
          <Field
            label={t('qualityTiers.name')}
            name="new-tier-name"
            required
            maxLength={80}
            value={newTier.name}
            onChange={(event) => setNewTier((current) => ({ ...current, name: event.target.value }))}
          />
          <Field
            label={t('qualityTiers.description')}
            name="new-tier-description"
            as="textarea"
            rows={4}
            required
            value={newTier.description}
            onChange={(event) =>
              setNewTier((current) => ({ ...current, description: event.target.value }))
            }
          />
          <label className="flex min-h-11 items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={newTier.active}
              onChange={(event) =>
                setNewTier((current) => ({ ...current, active: event.target.checked }))
              }
              className="size-4 accent-accent"
            />
            {t('qualityTiers.activeForEstimates')}
          </label>
          <Button type="submit" disabled={create.isPending}>
            {create.isPending ? t('qualityTiers.saving') : t('qualityTiers.add')}
          </Button>
        </form>
      </div>
    </AppShell>
  )
}
