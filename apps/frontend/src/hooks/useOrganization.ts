import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { toast } from 'sonner';

import {
  createOrganization,
  disableOrganization,
  enableOrganization,
  fetchOrganization,
  fetchOrganizations,
  updateOrganization,
} from '../services/organization.service';

export function useOrganizations() {
  return useQuery({
    queryKey: ['organizations'],
    queryFn: fetchOrganizations,
  });
}

export function useOrganization(id?: string) {
  return useQuery({
    queryKey: ['organizations', id],
    queryFn: () => fetchOrganization(id!),
    enabled: Boolean(id),
  });
}

export function useCreateOrganization() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createOrganization,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['organizations'],
      });

      toast.success('Organization created');
    },
  });
}

export function useUpdateOrganization() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: {
        name: string;
      };
    }) => updateOrganization(id, payload),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['organizations'],
      });

      toast.success('Organization updated');
    },
  });
}

export function useDisableOrganization() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: disableOrganization,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['organizations'],
      });

      toast.success('Organization disabled');
    },
  });
}

export function useEnableOrganization() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: enableOrganization,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['organizations'],
      });

      toast.success('Organization enabled');
    },
  });
}
