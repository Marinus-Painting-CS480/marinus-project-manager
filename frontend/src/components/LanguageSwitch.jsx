// EN / ES toggle, styled like the one on the dashboard pages.
// Signed in: the choice is also saved to the person's profile so it follows them to other devices.
import { useTranslation } from 'react-i18next'

import { useCurrentUser, useSetLocale } from '../api/useAuth.js'
import { LANGUAGES } from '../i18n.js'

const NAMES = { en: 'English', es: 'Español' } // each language names itself, never translated

export default function LanguageSwitch() {
  const { t, i18n } = useTranslation()
  const { data: user } = useCurrentUser()
  const setLocale = useSetLocale()

  const choose = (language) => {
    i18n.changeLanguage(language)
    if (user && user.locale !== language) setLocale.mutate(language)
  }

  return (
    <div
      role="group"
      aria-label={t('language.label')}
      className="flex rounded-xl border border-line bg-white p-1"
    >
      {LANGUAGES.map((language) => {
        const active = i18n.resolvedLanguage === language
        return (
          <button
            key={language}
            type="button"
            lang={language}
            aria-label={NAMES[language]}
            aria-pressed={active}
            onClick={() => choose(language)}
            className={`focus-ring min-h-11 min-w-11 rounded-lg px-3 text-xs font-medium tracking-label uppercase ${
              active ? 'bg-accent text-white' : 'text-muted hover:bg-surface hover:text-ink'
            }`}
          >
            {language}
          </button>
        )
      })}
    </div>
  )
}
