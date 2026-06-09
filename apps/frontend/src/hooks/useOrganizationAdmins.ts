import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { toast } from 'sonner';

import {
  createAdmin,
  deleteAdmin,
  disableAdmin,
  enableAdmin,
  fetchOrganizationAdmins,
  updateAdmin,
} from '../services/user.service';

export function useOrganizationAdmins(organizationId: string) {
  return useQuery({
    queryKey: ['organization-admins', organizationId],

    queryFn: () => fetchOrganizationAdmins(organizationId),

    enabled: !!organizationId,
  });
}

export function useCreateAdmin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createAdmin,

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['organization-admins', variables.organizationId],
      });

      toast.success('Admin created successfully');
    },
  });
}

export function useUpdateAdmin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
      organizationId,
    }: {
      id: string;
      organizationId: string;
      data: {
        name: string;
        email: string;
      };
    }) => updateAdmin(id, data),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['organization-admins', variables.organizationId],
      });

      toast.success('Admin updated successfully');
    },
  });
}

export function useDisableAdmin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      organizationId,
    }: {
      id: string;
      organizationId: string;
    }) => disableAdmin(id),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['organization-admins', variables.organizationId],
      });

      toast.success('Admin disabled');
    },
  });
}

export function useEnableAdmin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      organizationId,
    }: {
      id: string;
      organizationId: string;
    }) => enableAdmin(id),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['organization-admins', variables.organizationId],
      });

      toast.success('Admin enabled');
    },
  });
}

export function useDeleteAdmin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      organizationId,
    }: {
      id: string;
      organizationId: string;
    }) => deleteAdmin(id),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['organization-admins', variables.organizationId],
      });

      toast.success('Admin deleted');
    },
  });
}
