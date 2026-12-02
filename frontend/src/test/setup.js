// Runs before every test file: adds matchers like toBeInTheDocument(), loads the English/Spanish
// labels, and cleans the fake page after each test.
import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

import i18n from '../i18n.js'

afterEach(async () => {
  cleanup()
  vi.restoreAllMocks()
  localStorage.clear()
  await i18n.changeLanguage('en') // a test that switched to Spanish must not affect the next one
})
