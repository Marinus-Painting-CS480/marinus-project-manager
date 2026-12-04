import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// A fake server answer, so the tests never call the real backend.
const reply = (status, data) => ({ status, ok: status < 400, json: async () => data })

describe('api client', () => {
  let api

  beforeEach(async () => {
    vi.resetModules() // fresh copy each test (resets the "CSRF already fetched" memory)
    api = await import('./client.js')
    globalThis.fetch = vi.fn().mockResolvedValue(reply(200, { ok: true }))
    document.cookie = 'csrftoken=test-token-123'
  })

  afterEach(() => vi.restoreAllMocks())

  it('GET requests go to /api and do not ask for a CSRF token', async () => {
    await api.apiFetch('/auth/me')
    expect(fetch).toHaveBeenCalledTimes(1)
    const [url, options] = fetch.mock.calls[0]
    expect(url).toBe('/api/auth/me')
    expect(options.method).toBe('GET')
    expect(options.headers['X-CSRFToken']).toBeUndefined()
  })

  it('POST requests fetch the CSRF cookie first and send it as X-CSRFToken', async () => {
    await api.auth.login('owner@test.local', 'pw-test')
    expect(fetch.mock.calls[0][0]).toBe('/api/auth/csrf')
    const [url, options] = fetch.mock.calls[1]
    expect(url).toBe('/api/auth/login')
    expect(options.headers['X-CSRFToken']).toBe('test-token-123')
    expect(options.headers['Content-Type']).toBe('application/json')
    expect(JSON.parse(options.body)).toEqual({ email: 'owner@test.local', password: 'pw-test' })
  })

  it('only asks for the CSRF cookie once', async () => {
    await api.auth.logout()
    await api.auth.logout()
    const csrfCalls = fetch.mock.calls.filter(([url]) => url === '/api/auth/csrf')
    expect(csrfCalls).toHaveLength(1)
  })

  it('returns null for 204 No Content', async () => {
    fetch.mockResolvedValue(reply(204))
    await expect(api.projects.deletePhoto(1)).resolves.toBeNull()
  })

  it('throws ApiError with the status and Django message on errors', async () => {
    fetch.mockResolvedValue(reply(403, { detail: 'Not allowed' }))
    const error = await api.projects.get(5).catch((e) => e)
    expect(error).toBeInstanceOf(api.ApiError)
    expect(error.status).toBe(403)
    expect(error.message).toBe('Not allowed')
  })

  it('uses a generic message when the server sends no detail', async () => {
    fetch.mockResolvedValue({ status: 500, ok: false, json: async () => Promise.reject() })
    const error = await api.users.list().catch((e) => e)
    expect(error.message).toBe('Request failed (500)')
  })

  it('sends the selected account type during signup', async () => {
    await api.auth.signup({
      name: 'Customer',
      email: 'customer@example.test',
      password: 'secure-pass',
      role: 'customer',
    })
    expect(JSON.parse(fetch.mock.calls[1][1].body).role).toBe('customer')
  })

  it('sends photos as FormData without a JSON Content-Type', async () => {
    await api.projects.uploadPhotos(7, [new File(['x'], 'wall.jpg')], 3)
    const options = fetch.mock.calls[1][1]
    expect(options.body).toBeInstanceOf(FormData)
    expect(options.body.get('area_id')).toBe('3')
    expect(options.headers['Content-Type']).toBeUndefined()
  })

  it('encodes customer search text in the URL', async () => {
    await api.customers.search('a & b')
    expect(fetch.mock.calls[0][0]).toBe('/api/customers?search=a%20%26%20b')
  })

  // Every helper the pages will use: [call, expected URL, expected method]
  it.each([
    [(a) => a.auth.setLocale('es'), '/api/auth/me', 'PATCH'],
    [
      (a) => a.auth.signup({ name: 'New User', email: 'new@test.local', password: 'secure-pass' }),
      '/api/auth/signup',
      'POST',
    ],
    [(a) => a.users.list('lead'), '/api/users?role=lead', 'GET'],
    [(a) => a.users.updateRole(7, 'estimator'), '/api/users/7', 'PATCH'],
    [(a) => a.customers.create({ name: 'Test Customer' }), '/api/customers', 'POST'],
    [(a) => a.projects.list({ status: 'draft' }), '/api/projects?status=draft', 'GET'],
    [(a) => a.projects.summary(), '/api/projects/summary', 'GET'],
    [(a) => a.projects.create({ title: 'Test job' }), '/api/projects', 'POST'],
    [(a) => a.projects.saveDraft(1, {}), '/api/projects/1', 'PUT'],
    [(a) => a.projects.submitForEstimate(1), '/api/projects/1/submit', 'POST'],
    [(a) => a.estimates.tiers(), '/api/quality-tiers', 'GET'],
    [(a) => a.estimates.start(1), '/api/projects/1/estimate', 'POST'],
    [(a) => a.estimates.get(2), '/api/estimates/2', 'GET'],
    [(a) => a.estimates.save(2, {}), '/api/estimates/2', 'PUT'],
    [(a) => a.estimates.send(2), '/api/estimates/2/proposals', 'POST'],
    [(a) => a.estimates.newLink(3), '/api/proposals/3/link', 'POST'],
    [(a) => a.estimates.email(3), '/api/proposals/3/email', 'POST'],
    [(a) => a.estimates.revoke(3), '/api/proposals/3/revoke', 'POST'],
    [(a) => a.workOrders.list('scheduled'), '/api/work-orders?status=scheduled', 'GET'],
    [(a) => a.workOrders.get(4), '/api/work-orders/4', 'GET'],
    [(a) => a.workOrders.updateSchedule(4, {}), '/api/work-orders/4', 'PATCH'],
    [(a) => a.workOrders.setCrew(4, []), '/api/work-orders/4/assignments', 'PUT'],
    [(a) => a.workOrders.addNote(4, 'Test note'), '/api/work-orders/4/notes', 'POST'],
    [(a) => a.workOrders.newCustomerLink(4), '/api/work-orders/4/customer-link', 'POST'],
    [(a) => a.publicLinks.proposal('tok'), '/api/public/proposals/tok', 'GET'],
    [(a) => a.publicLinks.approve('tok', {}), '/api/public/proposals/tok/approve', 'POST'],
    [(a) => a.publicLinks.workOrder('tok'), '/api/public/work-orders/tok', 'GET'],
    [(a) => a.customerPortal.proposals(), '/api/customer/portal/proposals', 'GET'],
    [(a) => a.customerPortal.proposal(7), '/api/customer/portal/proposals/7', 'GET'],
    [
      (a) => a.customerPortal.approve(7, {}),
      '/api/customer/portal/proposals/7/approve',
      'POST',
    ],
    [(a) => a.customerPortal.workOrders(), '/api/customer/portal/work-orders', 'GET'],
  ])('helper %# calls the right URL and method', async (call, url, method) => {
    await call(api)
    const [lastUrl, options] = fetch.mock.calls.at(-1)
    expect(lastUrl).toBe(url)
    expect(options.method).toBe(method)
  })
})
