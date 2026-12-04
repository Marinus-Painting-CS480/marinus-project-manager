import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import {
  customerPortal,
  customers,
  estimates,
  projects,
  publicLinks,
  users,
  workOrders,
} from './client.js'

export const PROJECTS_KEY = ['projects']
export const CUSTOMERS_KEY = ['customers']
export const ESTIMATES_KEY = ['estimates']
export const WORK_ORDERS_KEY = ['work-orders']
export const CUSTOMER_PORTAL_KEY = ['customer-portal']

export function useProjectSummary() {
  return useQuery({
    queryKey: [...PROJECTS_KEY, 'summary'],
    queryFn: projects.summary,
  })
}

export function useProjects(params = {}) {
  return useQuery({
    queryKey: [...PROJECTS_KEY, 'list', params],
    queryFn: () => projects.list(params),
  })
}

export function useProject(id) {
  return useQuery({
    queryKey: [...PROJECTS_KEY, 'detail', id],
    queryFn: () => projects.get(id),
    enabled: Boolean(id),
  })
}

export function useSaveProject() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }) =>
      id ? projects.saveDraft(id, payload) : projects.create(payload),
    onSuccess: (project) => {
      queryClient.setQueryData([...PROJECTS_KEY, 'detail', project.id], project)
      queryClient.invalidateQueries({ queryKey: PROJECTS_KEY })
    },
  })
}

export function useSubmitProject() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id) => projects.submitForEstimate(id),
    onSuccess: (project) => {
      queryClient.setQueryData([...PROJECTS_KEY, 'detail', project.id], project)
      queryClient.invalidateQueries({ queryKey: PROJECTS_KEY })
    },
  })
}

export function useCustomers(search = '', enabled = true) {
  return useQuery({
    queryKey: [...CUSTOMERS_KEY, search],
    queryFn: () => customers.search(search),
    enabled,
  })
}

export function useSaveCustomer() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }) =>
      id ? customers.update(id, payload) : customers.create(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: CUSTOMERS_KEY }),
  })
}

export function useEstimateForProject(projectId) {
  return useQuery({
    queryKey: [...ESTIMATES_KEY, 'project', projectId],
    queryFn: () => estimates.start(projectId),
    enabled: Boolean(projectId),
  })
}

export function useWorkOrder(id) {
  return useQuery({
    queryKey: [...WORK_ORDERS_KEY, 'detail', id],
    queryFn: () => workOrders.get(id),
    enabled: Boolean(id),
  })
}

export function usePublicProposal(token) {
  return useQuery({
    queryKey: ['public-proposal', token],
    queryFn: () => publicLinks.proposal(token),
    enabled: Boolean(token),
    retry: false,
  })
}

export function usePublicWorkOrder(token) {
  return useQuery({
    queryKey: ['public-work-order', token],
    queryFn: () => publicLinks.workOrder(token),
    enabled: Boolean(token),
    retry: false,
  })
}

export function useCustomerProposals() {
  return useQuery({
    queryKey: [...CUSTOMER_PORTAL_KEY, 'proposals'],
    queryFn: customerPortal.proposals,
  })
}

export function useCustomerProposal(id) {
  return useQuery({
    queryKey: [...CUSTOMER_PORTAL_KEY, 'proposal', id],
    queryFn: () => customerPortal.proposal(id),
    enabled: Boolean(id),
  })
}

export function useCustomerWorkOrders() {
  return useQuery({
    queryKey: [...CUSTOMER_PORTAL_KEY, 'work-orders'],
    queryFn: customerPortal.workOrders,
  })
}

export function useApproveCustomerProposal() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }) => customerPortal.approve(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CUSTOMER_PORTAL_KEY })
    },
  })
}

export function useCrew(enabled = true) {
  return useQuery({
    queryKey: ['users', 'field-crew'],
    queryFn: async () => {
      const [employees, subcontractors] = await Promise.all([
        users.list('employee'),
        users.list('subcontractor'),
      ])
      return [...employees, ...subcontractors]
    },
    enabled,
  })
}

export function useInvalidateProjectsAndWorkOrders() {
  const queryClient = useQueryClient()
  return () => {
    queryClient.invalidateQueries({ queryKey: PROJECTS_KEY })
    queryClient.invalidateQueries({ queryKey: WORK_ORDERS_KEY })
  }
}
