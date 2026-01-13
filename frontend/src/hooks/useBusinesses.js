import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { businessesApi, emailsApi } from '../lib/api'

export function useBusinesses(skip = 0, limit = 100) {
  return useQuery({
    queryKey: ['businesses', skip, limit],
    queryFn: () => businessesApi.list(skip, limit),
  })
}

export function useBusiness(id) {
  return useQuery({
    queryKey: ['business', id],
    queryFn: () => businessesApi.get(id),
    enabled: !!id,
  })
}

export function useUploadCSV() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: businessesApi.uploadCSV,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['businesses'] })
    },
  })
}

// Email hooks
export function useEmailForBusiness(businessId) {
  return useQuery({
    queryKey: ['email', businessId],
    queryFn: () => emailsApi.getForBusiness(businessId),
    enabled: !!businessId,
  })
}

export function useGenerateEmail() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: emailsApi.generate,
    onSuccess: (data) => {
      queryClient.setQueryData(['email', data.business_id], data)
    },
  })
}

export function useUpdateEmail() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ({ emailId, data }) => emailsApi.update(emailId, data),
    onSuccess: (data) => {
      queryClient.setQueryData(['email', data.business_id], data)
    },
  })
}

export function useDeleteEmail() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: emailsApi.delete,
    onSuccess: (_, emailId) => {
      queryClient.invalidateQueries({ queryKey: ['email'] })
    },
  })
}

