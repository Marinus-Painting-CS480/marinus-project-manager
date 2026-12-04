import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useNavigate, useParams } from 'react-router'

import { publicLinks } from '../api/client.js'
import { usePublicProposal } from '../api/useProjects.js'
import Button from '../components/Button.jsx'
import Field from '../components/Field.jsx'
import PublicPageShell from '../components/PublicPageShell.jsx'

function money(value) {
  return `$${value ?? '0.00'}`
}

function formatDate(value, locale) {
  if (!value) return ''
  return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'UTC' }).format(
    new Date(value),
  )
}

export default function PublicProposalPage() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const { token } = useParams()
  const proposalQuery = usePublicProposal(token)
  const [selectedIds, setSelectedIds] = useState([])
  const [signature, setSignature] = useState('')
  const [acceptTerms, setAcceptTerms] = useState(false)
  const [approvalError, setApprovalError] = useState('')
  const approve = useMutation({
    mutationFn: (payload) => publicLinks.approve(token, payload),
    onSuccess: (result) => {
      if (result.work_order_path) navigate(result.work_order_path)
    },
    onError: () => setApprovalError(t('proposal.approvalError')),
  })

  if (proposalQuery.isPending) {
    return (
      <PublicPageShell>
        <p role="status" className="rounded-2xl border border-line bg-white p-6 text-sm text-muted">
          {t('proposal.loading')}
        </p>
      </PublicPageShell>
    )
  }
  if (proposalQuery.isError || !proposalQuery.data) {
    return (
      <PublicPageShell>
        <p role="alert" className="rounded-2xl border border-danger bg-white p-6 text-sm text-danger">
          {t('proposal.loadError')}
        </p>
      </PublicPageShell>
    )
  }

  const proposal = proposalQuery.data
  const snapshot = proposal.snapshot
  const approved = proposal.status === 'approved' || Boolean(proposal.approval)
  const optionalItems = snapshot.items.filter((item) => item.optional)

  function toggleOptional(id) {
    setSelectedIds((current) =>
      current.includes(id) ? current.filter((value) => value !== id) : [...current, id],
    )
  }

  function submit(event) {
    event.preventDefault()
    setApprovalError('')
    approve.mutate({
      signer_name: signature.trim(),
      signature: signature.trim(),
      selected_optional_item_ids: selectedIds,
      accept_terms: acceptTerms,
    })
  }

  return (
    <PublicPageShell>
      <header className="rounded-2xl border border-line bg-white p-6 shadow-sm sm:p-8">
        <p className="text-xs tracking-label text-muted uppercase">
          {t('proposal.project')} · {snapshot.version}
        </p>
        <h1 className="mt-2 text-2xl font-semibold">{t('proposal.title')}</h1>
        <p className="mt-2 text-sm text-muted">{t('proposal.subtitle')}</p>
        <p className="mt-5 text-lg font-medium">{snapshot.project.title}</p>
        <p className="text-sm text-muted">{snapshot.project.site_address}</p>
      </header>

      {approved && (
        <div role="status" className="rounded-2xl border border-line bg-white p-5">
          <p className="font-semibold">{t('proposal.approved')}</p>
          {proposal.approval && (
            <p className="mt-1 text-sm text-muted">
              {t('proposal.signedBy', { name: proposal.approval.signer_name })} ·{' '}
              {formatDate(proposal.approval.signed_at, i18n.language)}
            </p>
          )}
        </div>
      )}

      <section className="rounded-2xl border border-line bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold">{t('proposal.tier')}</h2>
        <p className="mt-2 font-medium">{snapshot.tier.name}</p>
        <p className="mt-1 whitespace-pre-line text-sm text-muted">{snapshot.tier.description}</p>
      </section>

      <section className="rounded-2xl border border-line bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold">{t('proposal.scope')}</h2>
        <div className="mt-4 divide-y divide-line">
          {snapshot.items
            .filter((item) => !item.optional)
            .map((item) => (
              <article key={item.id} className="grid gap-2 py-4 sm:grid-cols-[1fr_auto]">
                <div>
                  <p className="font-medium">{item.description}</p>
                  <p className="mt-1 text-sm text-muted">
                    {[item.area, item.prep, item.products, item.color, item.sheen, item.dimensions]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                </div>
                <p className="font-medium tabular-nums">{money(item.line_total)}</p>
              </article>
            ))}
        </div>
        {snapshot.exclusions?.length > 0 && (
          <div className="mt-5 border-t border-line pt-4">
            <h3 className="font-medium">{t('proposal.exclusions')}</h3>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted">
              {snapshot.exclusions.map((item, index) => (
                <li key={`${item.area}-${index}`}>{item.area}: {item.description}</li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {optionalItems.length > 0 && (
        <section className="rounded-2xl border border-line bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold">{t('proposal.optional')}</h2>
          <p className="mt-1 text-sm text-muted">{t('proposal.chooseOptional')}</p>
          <ul className="mt-3 divide-y divide-line">
            {optionalItems.map((item) => (
              <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                <label className="flex min-h-11 items-center gap-3">
                  <input
                    type="checkbox"
                    disabled={approved}
                    checked={selectedIds.includes(item.id)}
                    onChange={() => toggleOptional(item.id)}
                    className="size-4 accent-accent"
                  />
                  <span>
                    <span className="block font-medium">{item.description}</span>
                    <span className="text-sm text-muted">{item.area}</span>
                  </span>
                </label>
                <span className="font-medium tabular-nums">{money(item.line_total)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="rounded-2xl border border-line bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold">{t('proposal.terms')}</h2>
        <p className="mt-3 whitespace-pre-line text-sm leading-6 text-muted">{snapshot.terms}</p>
        <dl className="mt-5 max-w-sm border-t border-line pt-4 text-sm">
          <div className="flex justify-between gap-4 py-2">
            <dt>{t('proposal.baseTotal')}</dt>
            <dd className="font-semibold tabular-nums">{money(snapshot.base_total)}</dd>
          </div>
          <div className="flex justify-between gap-4 py-2">
            <dt>{t('proposal.optionalTotal')}</dt>
            <dd className="font-semibold tabular-nums">{money(snapshot.optional_total)}</dd>
          </div>
        </dl>
      </section>

      {!approved && (
        <form onSubmit={submit} className="space-y-5 rounded-2xl border border-line bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold">{t('proposal.approve')}</h2>
          {approvalError && (
            <p role="alert" className="text-sm text-danger">{approvalError}</p>
          )}
          <Field
            label={t('proposal.signature')}
            name="signature"
            required
            value={signature}
            onChange={(event) => setSignature(event.target.value)}
          />
          <label className="flex min-h-11 items-start gap-3 text-sm">
            <input
              type="checkbox"
              required
              checked={acceptTerms}
              onChange={(event) => setAcceptTerms(event.target.checked)}
              className="mt-1 size-4 accent-accent"
            />
            {t('proposal.acceptTerms')}
          </label>
          <Button type="submit" disabled={approve.isPending} className="w-full uppercase sm:w-auto">
            {approve.isPending ? t('proposal.approving') : t('proposal.approve')}
          </Button>
        </form>
      )}

      {approved && !proposal.approval && (
        <p className="text-sm text-muted">{t('proposal.approved')}</p>
      )}
      {proposal.approval && (
        <p className="text-sm text-muted">{t('proposal.contactOffice')}</p>
      )}
    </PublicPageShell>
  )
}
