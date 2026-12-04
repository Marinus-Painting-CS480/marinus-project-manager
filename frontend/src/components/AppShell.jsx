// App shell: the frame every signed-in page sits in. Same layout as the dashboard so the app looks
// like one product: black sidebar with the logo and navigation, a white top bar, and the page on a
// light gray background. Mobile-first: on phones the sidebar is hidden and the top bar shows the
// logo; from md (768px) up the sidebar appears.
// The menu depends on the role (office vs. field). That's only convenience: the server enforces
// permissions.
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'

import { isCustomer, isOffice, isOwner, useCurrentUser, useLogout } from '../api/useAuth.js'
import Button from './Button.jsx'
import LanguageSwitch from './LanguageSwitch.jsx'
import Logo from './Logo.jsx'

const OFFICE_NAV = ['dashboard', 'projects', 'estimates', 'workOrders', 'customers']
const FIELD_NAV = ['workOrders']
const CUSTOMER_NAV = ['customerPortal']
const NAV_PATHS = {
  dashboard: '/dashboard',
  projects: '/projects',
  estimates: '/estimates',
  workOrders: '/work-orders',
  customers: '/customers',
  users: '/users',
  qualityTiers: '/settings/quality-tiers',
  customerPortal: '/customer/portal',
}

function navClass(item, active) {
  return `block rounded-xl px-4 py-3 text-sm transition-colors ${
    item === active
      ? 'bg-sidebar-active font-medium text-white'
      : 'text-sidebar-muted hover:bg-sidebar-active hover:text-white'
  }`
}

export default function AppShell({ title, active = 'projects', children }) {
  const { t } = useTranslation()
  const { data: user } = useCurrentUser()
  const logout = useLogout()
  const navItems = isCustomer(user)
    ? CUSTOMER_NAV
    : isOffice(user)
    ? isOwner(user)
      ? [...OFFICE_NAV, 'users', 'qualityTiers']
      : OFFICE_NAV
    : FIELD_NAV

  return (
    <div className="flex min-h-dvh bg-surface">
      <aside className="hidden w-64 shrink-0 flex-col rounded-r-3xl bg-sidebar text-white md:flex">
        <div className="flex items-center gap-3 border-b border-white/10 px-6 py-8">
          <Logo className="size-10 shrink-0" />
          <div>
            <p className="text-lg leading-none font-semibold tracking-heading uppercase">Marinus</p>
            <p className="mt-1.5 text-xs tracking-label text-sidebar-muted uppercase">
              {t('brand.tagline')}
            </p>
          </div>
        </div>

        <nav aria-label={t('nav.label')} className="flex-1 space-y-1 px-4 py-6">
          {navItems.map((item) =>
            <Link
              key={item}
              to={NAV_PATHS[item]}
              aria-current={item === active ? 'page' : undefined}
              className={navClass(item, active)}
            >
              {t(`nav.${item}`)}
            </Link>,
          )}
        </nav>

        <p className="border-t border-white/10 p-4 text-xs text-sidebar-muted">
          {t('brand.name')} © 2026
        </p>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* On narrow phones the title keeps its room and the controls wrap to a second row. */}
        <header className="sticky top-0 z-10 mx-3 mt-3 flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-white px-4 py-3 shadow-sm sm:mx-5 sm:mt-5 sm:px-6">
          {/* On phones the sidebar is hidden, so the logo moves up here */}
          <Logo className="size-8 shrink-0 md:hidden" />
          <div className="min-w-0 flex-1 basis-40">
            <p className="text-xs tracking-label text-muted uppercase">{t('brand.name')}</p>
            <p className="truncate text-xl font-semibold">{title}</p>
          </div>

          <div className="ml-auto flex items-center gap-3">
            {user && (
              <div className="hidden text-right sm:block">
                <p className="text-sm font-medium">{user.name || user.email}</p>
                <p className="text-xs text-muted">{t(`roles.${user.role}`)}</p>
              </div>
            )}
            <LanguageSwitch />
            <Button
              type="button"
              variant="secondary"
              onClick={() => logout.mutate()}
              disabled={logout.isPending}
              className="shrink-0 px-3 text-xs tracking-label uppercase sm:px-4"
            >
              {logout.isPending ? t('auth.loggingOut') : t('auth.logout')}
            </Button>
          </div>
          <nav
            aria-label={t('nav.mobileLabel')}
            className="flex w-full gap-2 overflow-x-auto md:hidden"
          >
            {navItems.map((item) => (
                <Link
                  key={item}
                  to={NAV_PATHS[item]}
                  aria-current={item === active ? 'page' : undefined}
                  className={`shrink-0 rounded-xl px-3 py-2 text-sm ${
                    item === active
                      ? 'bg-ink font-medium text-white'
                      : 'bg-surface text-muted hover:text-ink'
                  }`}
                >
                  {t(`nav.${item}`)}
                </Link>
              ))}
          </nav>
        </header>

        <main className="w-full max-w-4xl flex-1 px-5 py-8 sm:px-8 sm:py-10">{children}</main>
      </div>
    </div>
  )
}
