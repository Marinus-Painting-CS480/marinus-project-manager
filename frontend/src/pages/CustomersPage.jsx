// Customers: everyone the office has done intake for, searchable by name, email or phone.
// Read-only for now; customers are added through the job intake form.
import { useDeferredValue, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { CUSTOMER_LIMIT, useCustomerSearch } from '../api/useCustomers.js'
import ButtonLink from '../components/ButtonLink.jsx'
import Field from '../components/Field.jsx'
import PageHeader from '../components/PageHeader.jsx'
import Panel, { PanelStatus } from '../components/Panel.jsx'
import Table, { Cell } from '../components/Table.jsx'

const contactLink =
  'focus-ring inline-flex min-h-11 items-center underline-offset-4 hover:underline'

export default function CustomersPage() {
  const { t } = useTranslation()
  const [search, setSearch] = useState('')
  // Typing stays smooth: the search runs on the settled value, not every keystroke.
  const deferredSearch = useDeferredValue(search)
  const query = useCustomerSearch(deferredSearch)
  const customers = query.data ?? []
  const searching = search.trim() !== ''

  const columns = [
    { key: 'name', label: t('customers.columns.name') },
    { key: 'email', label: t('customers.columns.email') },
    { key: 'phone', label: t('customers.columns.phone') },
  ]

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title={t('customers.title')}
        description={t('customers.intro')}
        action={
          <ButtonLink to="/projects/new" primary>
            {t('dashboard.newProject')}
          </ButtonLink>
        }
      />

      <Panel title={t('customers.listTitle')} description={t('customers.listIntro')}>
        <Field
          label={t('customers.search')}
          type="search"
          name="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          autoComplete="off"
          className="max-w-md"
        />

        <PanelStatus
          query={query}
          empty={customers.length === 0}
          loadingText={t('common.loading')}
          errorText={t('common.loadError')}
          emptyText={searching ? t('customers.noMatches') : t('customers.empty')}
        />

        {customers.length > 0 && (
          <>
            <p role="status" className="text-sm text-muted">
              {customers.length >= CUSTOMER_LIMIT
                ? t('customers.limited', { count: CUSTOMER_LIMIT })
                : t('customers.count', { count: customers.length })}
            </p>
            <Table columns={columns}>
              {customers.map((customer) => (
                <tr key={customer.id}>
                  <Cell className="font-medium">{customer.name}</Cell>
                  <Cell>
                    {customer.email ? (
                      <a href={`mailto:${customer.email}`} className={contactLink}>
                        {customer.email}
                      </a>
                    ) : (
                      <span className="text-muted">—</span>
                    )}
                  </Cell>
                  <Cell>
                    {customer.phone ? (
                      <a href={`tel:${customer.phone}`} className={contactLink}>
                        {customer.phone}
                      </a>
                    ) : (
                      <span className="text-muted">—</span>
                    )}
                  </Cell>
                </tr>
              ))}
            </Table>
          </>
        )}
      </Panel>
    </div>
  )
}
