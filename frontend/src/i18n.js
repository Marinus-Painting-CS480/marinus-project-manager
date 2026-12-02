// English / Spanish setup (i18next). Every label lives in src/locales/en.json and es.json.
// The chosen language is saved under the same key the dashboard pages use, so both stay in step.
// Once someone signs in, their saved profile language (user.locale) takes over.
import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

import en from './locales/en.json'
import es from './locales/es.json'

export const LANGUAGES = ['en', 'es']
const STORAGE_KEY = 'marinus-lang'

function savedLanguage() {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'es' ? 'es' : 'en'
  } catch {
    return 'en' // storage blocked (private mode): fall back to English
  }
}

i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, es: { translation: es } },
  lng: savedLanguage(),
  fallbackLng: 'en',
  initAsync: false, // resources are bundled, so labels are ready on first render
  interpolation: { escapeValue: false }, // React already escapes text
})

document.documentElement.lang = i18n.language

i18n.on('languageChanged', (language) => {
  document.documentElement.lang = language
  try {
    localStorage.setItem(STORAGE_KEY, language)
  } catch {
    // not saved; the language still applies for this visit
  }
})

export default i18n
