import { useTranslation } from 'react-i18next'

import LanguageSwitch from './LanguageSwitch.jsx'
import Logo from './Logo.jsx'

export default function PublicPageShell({ children }) {
  const { t } = useTranslation()

  return (
    <div className="min-h-dvh bg-surface">
      <header className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
        <div className="flex items-center gap-3">
          <Logo className="size-9" />
          <span className="text-sm font-semibold tracking-heading uppercase">{t('brand.name')}</span>
        </div>
        <LanguageSwitch />
      </header>
      <main className="mx-auto max-w-4xl space-y-6 px-5 pb-12 sm:px-8">{children}</main>
      <footer className="mx-auto max-w-4xl px-5 pb-8 text-xs text-muted sm:px-8">
        {t('brand.name')}
      </footer>
    </div>
  )
}
