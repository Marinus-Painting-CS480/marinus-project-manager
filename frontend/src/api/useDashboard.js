// Data for the dashboard, as TanStack Query hooks. Project numbers are office-only on the server,
// so pass `enabled: false` for painters and subcontractors instead of asking and getting a 403.
import { useQuery } from '@tanstack/react-query'

import { projects, workOrders } from './client.js'

// Every project status except these counts as active.
const INACTIVE_STATUSES = ['draft', 'cancelled']

export function useProjectSummary({ enabled = true } = {}) {
  return useQuery({
    queryKey: ['projects', 'summary'],
    queryFn: projects.summary,
    enabled,
    select: (counts) => ({
      total: Object.values(counts).reduce((total, count) => total + count, 0),
      active: Object.entries(counts)
        .filter(([status]) => !INACTIVE_STATUSES.includes(status))
        .reduce((total, [, count]) => total + count, 0),
      awaitingCustomer: counts.proposal_sent ?? 0,
    }),
  })
}

export function useRecentProjects({ limit = 5, enabled = true } = {}) {
  return useQuery({
    queryKey: ['projects', 'list', { ordering: 'newest' }],
    queryFn: () => projects.list({ ordering: 'newest' }),
    enabled,
    select: (list) => list.slice(0, limit),
  })
}

// Open work orders: office staff see all of them, crews only their own (the server decides).
export function useOpenWorkOrderCount() {
  return useQuery({
    queryKey: ['work-orders', 'list'],
    queryFn: () => workOrders.list(),
    select: (list) => list.filter((workOrder) => workOrder.status !== 'completed').length,
  })
}
