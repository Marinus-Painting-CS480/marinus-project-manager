import { useQuery } from '@tanstack/react-query'

import { workOrders } from './client.js'
import { isOffice } from './useAuth.js'

export const WORK_ORDERS_KEY = ['work-orders']

export function useWorkOrders(user) {
  return useQuery({
    queryKey: [...WORK_ORDERS_KEY, user?.id, user?.role],
    enabled: Boolean(user),
    queryFn: async () => {
      const currentWorkOrders = await workOrders.list()
      if (isOffice(user)) return currentWorkOrders

      const completedWorkOrders = await workOrders.list('completed')
      return [...currentWorkOrders, ...completedWorkOrders]
    },
  })
}
