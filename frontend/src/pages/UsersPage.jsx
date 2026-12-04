import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Navigate } from 'react-router'

import { isOwner, useCurrentUser, useUpdateUserRole, useUsers } from '../api/useAuth.js'
import { useCustomers } from '../api/useProjects.js'
import AppShell from '../components/AppShell.jsx'
import Button from '../components/Button.jsx'

const ROLES = ['owner', 'estimator', 'employee', 'subcontractor', 'customer']

export default function UsersPage() {
  const { t } = useTranslation()
  const { data: currentUser } = useCurrentUser()
  const canManageUsers = isOwner(currentUser)
  const { data: users, isPending, isError } = useUsers({ enabled: canManageUsers })
  const customers = useCustomers('', canManageUsers)
  const updateRole = useUpdateUserRole()
  const [drafts, setDrafts] = useState({})

  if (!canManageUsers) return <Navigate to="/" replace />

  return (
    <AppShell title={t('users.title')} active="users">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold">{t('users.title')}</h1>
          <p className="mt-2 text-sm text-muted">{t('users.subtitle')}</p>
        </div>

        {isPending && (
          <p role="status" className="text-sm text-muted">
            {t('users.loading')}
          </p>
        )}

        {isError && (
          <p
            role="alert"
            className="rounded-xl border border-danger bg-white px-4 py-3 text-sm text-danger"
          >
            {t('users.loadError')}
          </p>
        )}

        {updateRole.isError && (
          <p
            role="alert"
            className="rounded-xl border border-danger bg-white px-4 py-3 text-sm text-danger"
          >
            {t('users.updateError')}
          </p>
        )}

        {users?.length === 0 && <p className="text-sm text-muted">{t('users.empty')}</p>}

        {users?.length > 0 && (
          <div className="overflow-x-auto rounded-2xl border border-line bg-white shadow-sm">
            <table className="w-full min-w-max text-left text-sm">
              <thead className="border-b border-line bg-surface text-xs tracking-label text-muted uppercase">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium">
                    {t('users.name')}
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    {t('users.email')}
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    {t('users.role')}
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    {t('users.actions')}
                  </th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => {
                  const draft = drafts[user.id] ?? {
                    role: user.role,
                    customer_id: user.customer_id ? String(user.customer_id) : '',
                  }
                  const { role, customer_id: customerId } = draft
                  const changed =
                    role !== user.role ||
                    (role === 'customer' && (Number(customerId) || null) !== user.customer_id)
                  return (
                    <tr key={user.id} className="border-b border-line last:border-0">
                      <td className="px-4 py-4 font-medium">{user.name}</td>
                      <td className="px-4 py-4 text-muted">{user.email}</td>
                      <td className="px-4 py-4">
                        <label className="sr-only" htmlFor={`role-${user.id}`}>
                          {t('users.roleFor', { name: user.name })}
                        </label>
                        <select
                          id={`role-${user.id}`}
                          value={role}
                          onChange={(event) => {
                            const nextRole = event.target.value
                            setDrafts((current) => ({
                              ...current,
                              [user.id]: {
                                ...draft,
                                role: nextRole,
                                customer_id:
                                  nextRole === 'customer' ? customerId : '',
                              },
                            }))
                          }}
                          className="min-h-11 rounded-xl border border-line-strong bg-white px-3 py-2 shadow-sm focus-ring"
                        >
                          {ROLES.map((option) => (
                            <option key={option} value={option}>
                              {t(`roles.${option}`)}
                            </option>
                          ))}
                        </select>
                        {role === 'customer' && (
                          <div className="mt-3">
                            <label
                              className="mb-1 block text-xs font-medium text-muted"
                              htmlFor={`customer-${user.id}`}
                            >
                              {t('users.customerFor', { name: user.name })}
                            </label>
                            <select
                              id={`customer-${user.id}`}
                              value={customerId}
                              disabled={customers.isPending || customers.isError}
                              onChange={(event) =>
                                setDrafts((current) => ({
                                  ...current,
                                  [user.id]: { ...draft, customer_id: event.target.value },
                                }))
                              }
                              className="min-h-11 w-full rounded-xl border border-line-strong bg-white px-3 py-2 shadow-sm focus-ring"
                            >
                              <option value="">{t('users.noCustomerLink')}</option>
                              {customers.data?.map((customer) => (
                                <option key={customer.id} value={customer.id}>
                                  {customer.name} · {customer.email || t('common.notAvailable')}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-4">
                        <Button
                          type="button"
                          variant="secondary"
                          disabled={!changed || updateRole.isPending}
                          onClick={() =>
                            updateRole.mutate(
                                {
                                  id: user.id,
                                  role,
                                  customer_id:
                                    role === 'customer' ? Number(customerId) || null : null,
                                },
                              {
                                onSuccess: () =>
                                    setDrafts((current) => {
                                    const next = { ...current }
                                    delete next[user.id]
                                    return next
                                  }),
                              },
                            )
                          }
                          className="px-4 text-xs tracking-label uppercase"
                        >
                          {updateRole.isPending && updateRole.variables?.id === user.id
                            ? t('users.saving')
                            : t('users.save')}
                        </Button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AppShell>
  )
}
