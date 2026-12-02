import { describe, expect, it } from 'vitest'

import en from './en.json'
import es from './es.json'

// Every label must exist in both languages (CONTRIBUTING: "add keys to both files").
const keys = (object, prefix = '') =>
  Object.entries(object).flatMap(([key, value]) =>
    typeof value === 'object' ? keys(value, `${prefix}${key}.`) : [`${prefix}${key}`],
  )

describe('translation files', () => {
  it('have the same keys in English and Spanish', () => {
    expect(keys(es).sort()).toEqual(keys(en).sort())
  })

  it('have no empty labels', () => {
    for (const [language, file] of Object.entries({ en, es })) {
      const empty = keys(file).filter(
        (key) => key.split('.').reduce((value, part) => value[part], file) === '',
      )
      expect(empty, language).toEqual([])
    }
  })
})
