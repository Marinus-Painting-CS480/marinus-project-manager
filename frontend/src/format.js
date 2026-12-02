// Display-only formatting in the active language. Money arrives from the server as a string like
// "1250.00"; never add or multiply it here (the server calculates every total).

export function formatMoney(value, language = 'en') {
  if (value === null || value === undefined || value === '') return '—'
  return new Intl.NumberFormat(language === 'es' ? 'es-US' : 'en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(Number(value))
}

// Dates from the API: "2026-12-01" (date only) or a full timestamp.
export function formatDate(value, language = 'en') {
  if (!value) return '—'
  // A bare date means that calendar day; read it as local time so it doesn't shift a day.
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00`) : new Date(value)
  return new Intl.DateTimeFormat(language === 'es' ? 'es-US' : 'en-US', {
    dateStyle: 'medium',
  }).format(date)
}
