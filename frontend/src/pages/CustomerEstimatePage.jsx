import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router'

import { useApproveCustomerProposal, useCustomerProposal } from '../api/useProjects.js'
import Button from '../components/Button.jsx'
import Field from '../components/Field.jsx'
import AppShell from '../components/AppShell.jsx'

function money(value) {
  return `$${value ?? '0.00'}`
}

export default function CustomerEstimatePage() {
  const { t } = useTranslation()
  const { proposalId } = useParams()
  const proposalQuery = useCustomerProposal(proposalId)
  const approve = useApproveCustomerProposal()
  const [selectedIds, setSelectedIds] = useState([])
  const [signature, setSignature] = useState('')
  const [acceptTerms, setAcceptTerms] = useState(false)

  function submit(event) {
    event.preventDefault()
    approve.mutate({
      id: proposalId,
      payload: {
        signer_name: signature.trim(),
        signature: signature.trim(),
        selected_optional_item_ids: selectedIds,
        accept_terms: acceptTerms,
      },
    })
  }

  if (proposalQuery.isPending) {
    return (
      <AppShell title={t('proposal.title')} active="customerPortal">
        <p role="status" className="rounded-2xl border border-line bg-white p-6 text-sm text-muted">
          {t('proposal.loading')}
        </p>
      </AppShell>
    )
  }
  if (proposalQuery.isError || !proposalQuery.data) {
    return (
      <AppShell title={t('proposal.title')} active="customerPortal">
        <p
          role="alert"
          className="rounded-2xl border border-danger bg-white p-6 text-sm text-danger"
        >
          {t('proposal.loadError')}
        </p>
      </AppShell>
    )
  }

  const proposal = proposalQuery.data
  const snapshot = proposal.snapshot
  const approved = proposal.status === 'approved' || Boolean(proposal.approval)
  const optionalItems = snapshot.items.filter((item) => item.optional)

  return (
    <AppShell title={t('proposal.title')} active="customerPortal">
      <div className="space-y-5">
        <header className="rounded-2xl border border-line bg-white p-6 shadow-sm sm:p-8">
          <p className="text-xs tracking-label text-muted uppercase">
            {t('proposal.project')} · {t('estimates.version', { number: proposal.version })}
          </p>
          <h1 className="mt-2 text-2xl font-semibold">{snapshot.project.title}</h1>
          <p className="mt-1 text-sm text-muted">{snapshot.project.site_address}</p>
          <p className="mt-4 text-sm">{t(`estimates.proposalStatus.${proposal.status}`)}</p>
        </header>

        {approved && (
          <p role="status" className="rounded-2xl border border-line bg-white p-5 text-sm">
            {t('customerPortal.approved')}
          </p>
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
                      {[
                        item.area,
                        item.prep,
                        item.products,
                        item.color,
                        item.sheen,
                        item.dimensions,
                      ]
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
                  <li key={`${item.area}-${index}`}>
                    {item.area}: {item.description}
                  </li>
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
                <li
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-4"
                >
                  <label className="flex min-h-11 items-center gap-3">
                    <input
                      type="checkbox"
                      disabled={approved}
                      checked={
                        selectedIds.includes(item.id) ||
                        Boolean(approved && proposal.approval?.selected_item_ids?.includes(item.id))
                      }
                      onChange={() =>
                        setSelectedIds((current) =>
                          current.includes(item.id)
                            ? current.filter((id) => id !== item.id)
                            : [...current, item.id],
                        )
                      }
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
          <form
            onSubmit={submit}
            className="space-y-5 rounded-2xl border border-line bg-white p-6 shadow-sm"
          >
            <h2 className="text-lg font-semibold">{t('proposal.approve')}</h2>
            {approve.isError && (
              <p role="alert" className="text-sm text-danger">
                {t('proposal.approvalError')}
              </p>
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
            <Button
              type="submit"
              disabled={approve.isPending}
              className="w-full uppercase sm:w-auto"
            >
              {approve.isPending ? t('proposal.approving') : t('proposal.approve')}
            </Button>
          </form>
        )}
      </div>
    </AppShell>
  )
}
