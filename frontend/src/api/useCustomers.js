// Customers (office staff only on the server). The server returns at most 100 matches, by name.
import { keepPreviousData, useQuery } from '@tanstack/react-query'

import { customers } from './client.js'

export const CUSTOMER_LIMIT = 100

export function useCustomerSearch(search) {
  const term = search.trim()
  return useQuery({
    queryKey: ['customers', 'search', term],
    queryFn: () => customers.search(term),
    placeholderData: keepPreviousData, // keep the old rows while the next search loads
  })
}
