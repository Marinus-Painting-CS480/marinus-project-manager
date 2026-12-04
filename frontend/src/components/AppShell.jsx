// App shell: the frame every signed-in page sits in. Same layout as the dashboard so the app looks
// like one product: black sidebar with the logo and navigation, a white top bar, and the page on a
// light gray background. Mobile-first: on phones the sidebar is hidden and the top bar shows the
// logo; from md (768px) up the sidebar appears.
// The menu depends on the role (office vs. field). That's only convenience: the server enforces
// permissions.
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'

import { isOffice, useCurrentUser, useLogout } from '../api/useAuth.js'
import LanguageSwitch from './LanguageSwitch.jsx'
import Logo from './Logo.jsx'

const OFFICE_NAV = ['dashboard', 'projects', 'estimates', 'workOrders', 'customers']
const FIELD_NAV = ['dashboard', 'workOrders']

// Menu items whose page exists in the React app. The rest stay plain labels until they're built.
const NAV_ROUTES = {
  dashboard: '/',
  projects: '/projects',
  estimates: '/estimates',
  workOrders: '/work-orders',
  customers: '/customers',
}

export default function AppShell({ title, active, children }) {
  const { t } = useTranslation()
  const { data: user } = useCurrentUser()
  const logout = useLogout()
  const navItems = isOffice(user) ? OFFICE_NAV : FIELD_NAV

  return (
    <div className="flex min-h-dvh bg-surface">
      <aside className="hidden w-64 shrink-0 flex-col bg-sidebar text-white md:flex">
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
          {navItems.map((item) => {
            const current = item === active
            const route = NAV_ROUTES[item]
            const className = `block border-l-2 px-4 py-3 text-sm ${
              current
                ? 'border-champagne bg-sidebar-active font-medium text-white'
                : 'border-transparent text-sidebar-muted'
            }`
            return route ? (
              <Link
                key={item}
                to={route}
                aria-current={current ? 'page' : undefined}
                className={`focus-ring ${className} ${current ? '' : 'hover:text-white'}`}
              >
                {t(`nav.${item}`)}
              </Link>
            ) : (
              <span key={item} className={className}>
                {t(`nav.${item}`)}
              </span>
            )
          })}
        </nav>

        <p className="border-t border-white/10 p-4 text-xs text-sidebar-muted">
          {t('brand.name')} © 2026
        </p>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* On narrow phones the title keeps its room and the controls wrap to a second row. */}
        <header className="sticky top-0 z-10 flex flex-wrap items-center gap-3 border-b border-line bg-white px-5 py-4 sm:px-8">
          {/* On phones the sidebar is hidden, so the logo moves up here and leads home */}
          <Link to="/" aria-label={t('nav.dashboard')} className="focus-ring shrink-0 md:hidden">
            <Logo className="size-8" />
          </Link>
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
            <button
              type="button"
              onClick={() => logout.mutate()}
              disabled={logout.isPending}
              className="focus-ring min-h-11 shrink-0 border border-ink px-3 text-xs font-medium tracking-label uppercase transition-colors hover:bg-ink hover:text-white disabled:opacity-60 sm:px-4"
            >
              {logout.isPending ? t('auth.loggingOut') : t('auth.logout')}
            </button>
          </div>
        </header>

        <main className="w-full max-w-4xl flex-1 px-5 py-8 sm:px-8 sm:py-10">{children}</main>
      </div>
    </div>
  )
}
