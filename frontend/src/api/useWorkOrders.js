// Work orders for every role. The server shapes the answer: office staff get all jobs and prices,
// crews only the jobs they're assigned to and no customer prices.
import { useQuery } from '@tanstack/react-query'

import { workOrders } from './client.js'

export function useWorkOrderList() {
  return useQuery({ queryKey: ['work-orders', 'list'], queryFn: () => workOrders.list() })
}

// Details load only when a work order is opened.
export function useWorkOrder(workOrderId, { enabled = true } = {}) {
  return useQuery({
    queryKey: ['work-orders', 'detail', workOrderId],
    queryFn: () => workOrders.get(workOrderId),
    enabled,
  })
}
