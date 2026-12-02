// App shell: the frame every page sits in. Same layout as the dashboard so the app looks like one product:
// black sidebar with the logo and navigation, a white top bar, and the page on a light gray background.
// Mobile-first: on phones the sidebar is hidden and the top bar shows the logo; from md (768px) up the
// sidebar appears.
// TODO(SCRUM-26): replace hard-coded text with i18n keys once English/Spanish setup lands.
import Logo from './Logo.jsx'

const NAV_ITEMS = ['Dashboard', 'Projects', 'Estimates', 'Work Orders', 'Customers']

export default function AppShell({ title, active = 'Projects', children }) {
  return (
    <div className="flex min-h-dvh bg-surface">
      <aside className="hidden w-64 shrink-0 flex-col bg-sidebar text-white md:flex">
        <div className="flex items-center gap-3 border-b border-white/10 px-6 py-8">
          <Logo className="size-10 shrink-0" />
          <div>
            <p className="text-lg leading-none font-semibold tracking-heading uppercase">Marinus</p>
            <p className="mt-1.5 text-xs tracking-label text-sidebar-muted uppercase">
              Painting Studio
            </p>
          </div>
        </div>

        <nav aria-label="Main" className="flex-1 space-y-1 px-4 py-6">
          {NAV_ITEMS.map((item) => (
            <span
              key={item}
              aria-current={item === active ? 'page' : undefined}
              className={`block border-l-2 px-4 py-3 text-sm ${
                item === active
                  ? 'border-champagne bg-sidebar-active font-medium text-white'
                  : 'border-transparent text-sidebar-muted'
              }`}
            >
              {item}
            </span>
          ))}
        </nav>

        <p className="border-t border-white/10 p-4 text-xs text-sidebar-muted">
          Marinus Painting © 2026
        </p>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex items-center gap-3 border-b border-line bg-white px-5 py-4 sm:px-8">
          {/* On phones the sidebar is hidden, so the logo moves up here */}
          <Logo className="size-8 shrink-0 md:hidden" />
          <div>
            <p className="text-xs tracking-label text-muted uppercase">Marinus Painting</p>
            <p className="text-xl font-semibold">{title}</p>
          </div>
        </header>

        <main className="w-full max-w-4xl flex-1 px-5 py-8 sm:px-8 sm:py-10">{children}</main>
      </div>
    </div>
  )
}
