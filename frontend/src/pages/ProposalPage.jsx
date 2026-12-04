// React version of the proposal.html mockup: what the customer sees at their private link
// (/p/:token). No account needed. Shows the frozen proposal from the server: scope, tier,
// optional items, exclusions, terms and price. Online approval and signing come later, so the
// buttons are shown but disabled, as in the mockup.
import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router'

import { ApiError } from '../api/client.js'
import { usePublicProposal } from '../api/useProjects.js'
import { buttonClass } from '../components/buttonClass.js'
import LanguageSwitch from '../components/LanguageSwitch.jsx'
import Logo from '../components/Logo.jsx'
import Panel from '../components/Panel.jsx'
import { formatDate, formatMoney } from '../format.js'

function errorKey(error) {
  if (error instanceof ApiError && error.status === 410) return 'proposal.errors.closed'
  if (error instanceof ApiError && error.status === 404) return 'proposal.errors.invalid'
  return 'common.loadError'
}

function ScopeList({ items, money }) {
  return (
    <ul className="divide-y divide-line border-t border-line">
      {items.map((item) => (
        <li key={item.id} className="flex flex-wrap items-baseline justify-between gap-3 py-3">
          <div className="min-w-0">
            <p className="text-sm font-medium">
              <span aria-hidden="true">✓ </span>
              {item.area ? `${item.area} – ${item.description}` : item.description}
            </p>
            {[item.products, item.color, item.sheen].some(Boolean) && (
              <p className="text-sm text-muted">
                {[item.products, item.color, item.sheen].filter(Boolean).join(' · ')}
              </p>
            )}
          </div>
          <p className="text-sm">{money(item.line_total)}</p>
        </li>
      ))}
    </ul>
  )
}

function Proposal({ proposal }) {
  const { t, i18n } = useTranslation()
  const money = (value) => formatMoney(value, i18n.resolvedLanguage)
  const { snapshot, approval } = proposal
  const included = snapshot.items.filter((item) => !item.optional)
  const optional = snapshot.items.filter((item) => item.optional)

  return (
    <div className="flex flex-col gap-6">
      <Panel>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-xs tracking-label text-muted uppercase">{t('brand.name')}</p>
            <h1 className="mt-1 text-3xl font-light tracking-tight">{t('proposal.title')}</h1>
            <p className="mt-2 font-medium">{snapshot.project.title}</p>
            <p className="text-sm text-muted">
              {t(`projectType.${snapshot.project.project_type}`)}
              {snapshot.project.site_address && ` · ${snapshot.project.site_address}`}
            </p>
            <p className="text-sm text-muted">
              {t('proposal.preparedFor', { name: snapshot.project.customer_name })} ·{' '}
              {t('estimate.version', { version: proposal.version })}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs tracking-label text-muted uppercase">{t('proposal.total')}</p>
            <p className="text-4xl font-light tracking-tight">{money(snapshot.base_total)}</p>
            {optional.length > 0 && (
              <p className="text-sm text-muted">
                {t('proposal.optionalExtra', { amount: money(snapshot.optional_total) })}
              </p>
            )}
          </div>
        </div>
      </Panel>

      <Panel title={t('proposal.tier', { name: snapshot.tier.name })}>
        <p className="text-sm whitespace-pre-line text-muted">{snapshot.tier.description}</p>
      </Panel>

      <Panel title={t('proposal.scope')}>
        <ScopeList items={included} money={money} />
      </Panel>

      {optional.length > 0 && (
        <Panel title={t('proposal.optionalTitle')} description={t('proposal.optionalIntro')}>
          <ScopeList items={optional} money={money} />
        </Panel>
      )}

      {snapshot.exclusions.length > 0 && (
        <Panel title={t('proposal.exclusions')}>
          <ul className="list-disc pl-5 text-sm text-muted">
            {snapshot.exclusions.map((item, index) => (
              <li key={index}>{`${item.area} – ${item.description}`}</li>
            ))}
          </ul>
        </Panel>
      )}

      {snapshot.terms && (
        <Panel title={t('proposal.terms')}>
          <p className="text-sm whitespace-pre-line">{snapshot.terms}</p>
        </Panel>
      )}

      <Panel>
        {approval ? (
          <p role="status" className="text-sm">
            {t('proposal.signed', {
              name: approval.signer_name,
              date: formatDate(approval.signed_at, i18n.resolvedLanguage),
              amount: money(approval.final_amount),
            })}
          </p>
        ) : (
          <>
            <div className="flex flex-col gap-3 sm:flex-row">
              <button type="button" disabled className={`${buttonClass(true)} opacity-60`}>
                {t('proposal.approve')}
              </button>
              <button type="button" disabled className={`${buttonClass()} opacity-60`}>
                {t('proposal.requestChanges')}
              </button>
            </div>
            <p className="text-sm text-muted">{t('proposal.comingSoon')}</p>
          </>
        )}
      </Panel>
    </div>
  )
}

export default function ProposalPage() {
  const { t } = useTranslation()
  const { token } = useParams()
  const proposal = usePublicProposal(token)

  return (
    <div className="flex min-h-dvh flex-col bg-surface">
      <header className="flex items-center justify-between gap-4 border-b border-line bg-white px-5 py-4 sm:px-8">
        <div className="flex items-center gap-3">
          <Logo className="size-8 shrink-0" />
          <p className="text-xs font-semibold tracking-heading uppercase">{t('brand.name')}</p>
        </div>
        <LanguageSwitch />
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-8 sm:px-8 sm:py-10">
        {proposal.isPending && (
          <p role="status" className="text-sm text-muted">
            {t('common.loading')}
          </p>
        )}
        {proposal.isError && (
          <Panel>
            <p role="alert" className="text-sm text-danger">
              {t(errorKey(proposal.error))}
            </p>
          </Panel>
        )}
        {proposal.data && <Proposal proposal={proposal.data} />}
      </main>
    </div>
  )
}
