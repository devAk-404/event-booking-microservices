import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { toast } from 'sonner';

import {
  createOrganizationUser,
  disableOrganizationUser,
  enableOrganizationUser,
  fetchOrganizationUser,
  fetchOrganizationUsers,
  updateOrganizationUser,
} from '../services/user.service';

import type { UpdateOrganizationUserPayload } from '../types';

export function useOrganizationUsers() {
  return useQuery({
    queryKey: ['organization-users'],

    queryFn: fetchOrganizationUsers,
  });
}

export function useOrganizationUser(id: string) {
  return useQuery({
    queryKey: ['organization-users', id],

    queryFn: () => fetchOrganizationUser(id),

    enabled: Boolean(id),
  });
}

export function useUpdateOrganizationUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateOrganizationUserPayload;
    }) => updateOrganizationUser(id, payload),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['organization-users'],
      });

      queryClient.invalidateQueries({
        queryKey: ['organization-users', variables.id],
      });

      toast.success('User updated successfully');
    },
  });
}

export function useEnableOrganizationUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: enableOrganizationUser,

    onSuccess: (_, userId) => {
      queryClient.invalidateQueries({
        queryKey: ['organization-users'],
      });

      queryClient.invalidateQueries({
        queryKey: ['organization-users', userId],
      });

      toast.success('User enabled successfully');
    },
  });
}

export function useDisableOrganizationUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: disableOrganizationUser,

    onSuccess: (_, userId) => {
      queryClient.invalidateQueries({
        queryKey: ['organization-users'],
      });

      queryClient.invalidateQueries({
        queryKey: ['organization-users', userId],
      });

      toast.success('User disabled successfully');
    },
  });
}

export function useCreateOrganizationUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createOrganizationUser,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['organization-users'],
      });
    },
  });
}
