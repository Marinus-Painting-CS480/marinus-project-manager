import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { useCustomers, useSaveCustomer } from '../api/useProjects.js'
import AppShell from '../components/AppShell.jsx'
import Button from '../components/Button.jsx'
import Field from '../components/Field.jsx'

const emptyCustomer = { name: '', email: '', phone: '' }

export default function CustomersPage() {
  const { t } = useTranslation()
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)
  const [form, setForm] = useState(emptyCustomer)
  const customers = useCustomers(search)
  const saveCustomer = useSaveCustomer()

  function update(name, value) {
    setForm((current) => ({ ...current, [name]: value }))
  }

  function submit(event) {
    event.preventDefault()
    saveCustomer.mutate(
      { id: selected?.id, payload: form },
      {
        onSuccess: (customer) => {
          setSelected(customer)
          setForm({ name: customer.name, email: customer.email, phone: customer.phone })
        },
      },
    )
  }

  return (
    <AppShell title={t('pages.customers')} active="customers">
      <div className="space-y-6">
        <header>
          <h1 className="text-2xl font-semibold">{t('customers.title')}</h1>
          <p className="mt-2 text-sm text-muted">{t('customers.subtitle')}</p>
        </header>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(20rem,0.7fr)]">
          <section className="rounded-2xl border border-line bg-white shadow-sm">
            <div className="border-b border-line p-4 sm:p-5">
              <label className="flex flex-col gap-2">
                <span className="text-xs font-medium tracking-label text-muted uppercase">
                  {t('common.search')}
                </span>
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder={t('customers.searchPlaceholder')}
                  className="min-h-11 rounded-xl border border-line-strong px-3 py-2 text-base focus-ring"
                />
              </label>
            </div>
            {customers.isPending ? (
              <p role="status" className="p-5 text-sm text-muted">
                {t('customers.loading')}
              </p>
            ) : customers.isError ? (
              <p role="alert" className="p-5 text-sm text-danger">
                {t('customers.loadError')}
              </p>
            ) : customers.data?.length ? (
              <ul className="divide-y divide-line">
                {customers.data.map((customer) => (
                  <li key={customer.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setSelected(customer)
                        setForm({
                          name: customer.name,
                          email: customer.email,
                          phone: customer.phone,
                        })
                      }}
                      aria-pressed={selected?.id === customer.id}
                      className={`focus-ring w-full p-4 text-left hover:bg-surface sm:p-5 ${
                        selected?.id === customer.id ? 'bg-surface' : ''
                      }`}
                    >
                      <span className="block font-medium">{customer.name}</span>
                      <span className="mt-1 block text-sm text-muted">
                        {[customer.email, customer.phone].filter(Boolean).join(' · ') ||
                          t('common.notAvailable')}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="p-5 text-sm text-muted">{t('customers.empty')}</p>
            )}
          </section>

          <form
            onSubmit={submit}
            className="flex h-fit flex-col gap-5 rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-6"
          >
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold">
                {selected ? t('customers.edit') : t('customers.new')}
              </h2>
              {selected && (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    setSelected(null)
                    setForm(emptyCustomer)
                  }}
                  className="px-3"
                >
                  {t('customers.cancel')}
                </Button>
              )}
            </div>
            {saveCustomer.isError && (
              <p role="alert" className="rounded-xl border border-danger p-3 text-sm text-danger">
                {t('customers.saveError', { message: saveCustomer.error.message })}
              </p>
            )}
            <Field
              label={t('customers.name')}
              name="name"
              required
              value={form.name}
              onChange={(event) => update('name', event.target.value)}
            />
            <Field
              label={t('customers.phone')}
              name="phone"
              type="tel"
              value={form.phone}
              onChange={(event) => update('phone', event.target.value)}
            />
            <Field
              label={t('customers.email')}
              name="email"
              type="email"
              value={form.email}
              onChange={(event) => update('email', event.target.value)}
            />
            <Button type="submit" disabled={saveCustomer.isPending} className="uppercase">
              {saveCustomer.isPending ? t('customers.saving') : t('customers.save')}
            </Button>
          </form>
        </div>
      </div>
    </AppShell>
  )
}
