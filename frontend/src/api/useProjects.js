// Projects and their estimates (office staff only on the server).
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { estimates, projects, publicLinks } from './client.js'

// Projects that still need estimating work or a customer answer: the estimator's queue.
export const ESTIMATE_QUEUE_STATUSES = ['waiting_for_estimate', 'estimating', 'proposal_sent']

// The project list, newest first. Same cache entry the dashboard's "recent projects" uses.
export function useProjectList() {
  return useQuery({
    queryKey: ['projects', 'list', { ordering: 'newest' }],
    queryFn: () => projects.list({ ordering: 'newest' }),
  })
}

// Projects waiting on an estimate or the customer, earliest due date first.
export function useEstimateQueue() {
  return useQuery({
    queryKey: ['projects', 'list', { ordering: 'due_date' }],
    queryFn: () => projects.list({ ordering: 'due_date' }),
    select: (list) => list.filter((project) => ESTIMATE_QUEUE_STATUSES.includes(project.status)),
  })
}

export function useProject(projectId) {
  return useQuery({
    queryKey: ['projects', 'detail', projectId],
    queryFn: () => projects.get(projectId),
  })
}

// The project's estimate. The server only has "open (or create) the estimate", so this asks only
// when the project already has one; creating it is the explicit Start estimate button below.
export function useProjectEstimate(projectId, { enabled = true } = {}) {
  return useQuery({
    queryKey: ['estimates', 'project', projectId],
    queryFn: () => estimates.start(projectId),
    enabled,
  })
}

// The customer's proposal link (/p/:token). No account needed.
export function usePublicProposal(token) {
  return useQuery({
    queryKey: ['public', 'proposal', token],
    queryFn: () => publicLinks.proposal(token),
  })
}

export function useStartEstimate(projectId) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => estimates.start(projectId),
    onSuccess: (estimate) => {
      queryClient.setQueryData(['estimates', 'project', projectId], estimate)
      // Starting moves the project from "waiting for estimate" to "estimating".
      queryClient.invalidateQueries({ queryKey: ['projects'] })
    },
  })
}
