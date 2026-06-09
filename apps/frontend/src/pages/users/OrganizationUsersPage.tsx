import { zodResolver } from '@hookform/resolvers/zod';

import { Pencil, Plus, Power, Search, Shield } from 'lucide-react';

import { useMemo, useState } from 'react';

import { useForm } from 'react-hook-form';

import { z } from 'zod';

import { PageHeader } from '../../components/common/PageHeader';
import { Button } from '../../components/common/Button';
import { DataTable } from '../../components/tables/DataTable';
import { ErrorState } from '../../components/common/ErrorState';
import { SkeletonCard } from '../../components/common/SkeletonCard';
import { ConfirmationDialog } from '../../components/common/ConfirmationDialog';

import { TextField } from '../../components/forms/TextField';

import {
  useOrganizationUsers,
  useUpdateOrganizationUser,
  useDisableOrganizationUser,
  useEnableOrganizationUser,
  useCreateOrganizationUser,
} from '../../hooks/useOrganizationUsers';

import type { OrganizationUser } from '../../types';

const userSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),

  email: z.string().email('Enter a valid email'),

  password: z.string().optional(),
});

type UserFormValues = z.infer<typeof userSchema>;

export function OrganizationUsersPage() {
  const usersQuery = useOrganizationUsers();

  const updateUserMutation = useUpdateOrganizationUser();

  const disableUserMutation = useDisableOrganizationUser();

  const enableUserMutation = useEnableOrganizationUser();

  const createUserMutation = useCreateOrganizationUser();

  const [search, setSearch] = useState('');

  const [formOpen, setFormOpen] = useState(false);

  const [editingUser, setEditingUser] = useState<OrganizationUser | null>(null);

  const [selectedUser, setSelectedUser] = useState<OrganizationUser | null>(
    null
  );

  const [disableDialog, setDisableDialog] = useState(false);

  const [enableDialog, setEnableDialog] = useState(false);

  const form = useForm<UserFormValues>({
    resolver: zodResolver(userSchema),

    defaultValues: {
      name: '',
      email: '',
    },
  });

  const users = useMemo(() => {
    if (!usersQuery.data) {
      return [];
    }

    return usersQuery.data.filter(
      (user) =>
        user.name.toLowerCase().includes(search.toLowerCase()) ||
        user.email.toLowerCase().includes(search.toLowerCase())
    );
  }, [usersQuery.data, search]);

  function openCreateForm() {
    setEditingUser(null);

    form.reset({
      name: '',
      email: '',
      password: '',
    });

    setFormOpen(true);
  }

  function openEditForm(user: OrganizationUser) {
    setEditingUser(user);

    form.reset({
      name: user.name,
      email: user.email,
    });

    setFormOpen(true);
  }

  function openDisableDialog(user: OrganizationUser) {
    setSelectedUser(user);

    setDisableDialog(true);
  }

  function openEnableDialog(user: OrganizationUser) {
    setSelectedUser(user);

    setEnableDialog(true);
  }

  const submitUser = form.handleSubmit(async (values) => {
    if (editingUser) {
      await updateUserMutation.mutateAsync({
        id: editingUser.id,

        payload: {
          name: values.name,

          email: values.email,
        },
      });
    } else {
      await createUserMutation.mutateAsync({
        name: values.name,

        email: values.email,

        password: values.password || '',
      });
    }

    setFormOpen(false);

    form.reset();

    await usersQuery.refetch();
  });

  const columns = [
    {
      key: 'user',

      header: 'User',

      render: (user: OrganizationUser) => (
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-950">
            <Shield className="size-5 text-blue-600 dark:text-blue-400" />
          </div>

          <div>
            <div className="font-semibold text-slate-900 dark:text-white">
              {user.name}
            </div>

            <div className="text-xs text-slate-500">{user.email}</div>
          </div>
        </div>
      ),
    },

    {
      key: 'role',

      header: 'Role',

      render: (user: OrganizationUser) => (
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium dark:bg-slate-800">
          {user.role}
        </span>
      ),
    },

    {
      key: 'status',

      header: 'Status',

      render: (user: OrganizationUser) => (
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            user.isActive
              ? 'bg-emerald-100 text-emerald-700'
              : 'bg-rose-100 text-rose-700'
          }`}
        >
          {user.isActive ? 'ACTIVE' : 'DISABLED'}
        </span>
      ),
    },

    {
      key: 'createdAt',

      header: 'Created',

      render: (user: OrganizationUser) =>
        new Date(user.createdAt).toLocaleDateString(),
    },

    {
      key: 'actions',

      header: 'Actions',

      render: (user: OrganizationUser) => (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="secondary"
            className="px-3"
            onClick={() => openEditForm(user)}
          >
            <Pencil className="size-4" />
          </Button>

          {user.isActive ? (
            <Button
              variant="danger"
              className="px-3"
              onClick={() => openDisableDialog(user)}
            >
              <Power className="size-4" />
            </Button>
          ) : (
            <Button className="px-3" onClick={() => openEnableDialog(user)}>
              Enable
            </Button>
          )}
        </div>
      ),
    },
  ];

  if (usersQuery.isLoading) {
    return (
      <div className="space-y-4">
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  if (usersQuery.isError) {
    return (
      <ErrorState
        error={usersQuery.error}
        onRetry={() => usersQuery.refetch()}
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Organization Users"
        description="Manage users within your organization."
        actions={
          <Button onClick={openCreateForm}>
            <Plus className="size-4" />
            Add User
          </Button>
        }
      />

      <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search users by name or email..."
            className="h-11 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 dark:border-slate-700 dark:bg-slate-950"
          />
        </div>

        <DataTable columns={columns} data={users} getRowId={(row) => row.id} />
      </div>

      {formOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/60 p-4">
          <form
            onSubmit={submitUser}
            className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  {editingUser ? 'Edit User' : 'Create User'}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  {editingUser
                    ? 'Update user details.'
                    : 'Create a new user for your organization.'}
                </p>
              </div>

              <Button
                type="button"
                variant="ghost"
                onClick={() => setFormOpen(false)}
              >
                Close
              </Button>
            </div>

            <div className="mt-6 space-y-4">
              <TextField
                label="Name"
                {...form.register('name')}
                error={form.formState.errors.name?.message}
              />

              <TextField
                label="Email"
                {...form.register('email')}
                error={form.formState.errors.email?.message}
              />

              {!editingUser && (
                <TextField
                  label="Password"
                  type="password"
                  {...form.register('password')}
                  error={form.formState.errors.password?.message}
                />
              )}
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setFormOpen(false)}
              >
                Cancel
              </Button>

              <Button
                type="submit"
                disabled={
                  updateUserMutation.isPending || createUserMutation.isPending
                }
              >
                {editingUser ? 'Update User' : 'Create User'}
              </Button>
            </div>
          </form>
        </div>
      )}

      <ConfirmationDialog
        open={disableDialog}
        title="Disable User"
        description="This user will no longer be able to log in."
        confirmText="Disable"
        confirmVariant="danger"
        loading={disableUserMutation.isPending}
        onCancel={() => setDisableDialog(false)}
        onConfirm={async () => {
          if (!selectedUser) {
            return;
          }

          await disableUserMutation.mutateAsync(selectedUser.id);

          setDisableDialog(false);
          setSelectedUser(null);
        }}
      />

      <ConfirmationDialog
        open={enableDialog}
        title="Enable User"
        description="This user will regain access."
        confirmText="Enable"
        confirmVariant="primary"
        loading={enableUserMutation.isPending}
        onCancel={() => setEnableDialog(false)}
        onConfirm={async () => {
          if (!selectedUser) {
            return;
          }

          await enableUserMutation.mutateAsync(selectedUser.id);

          setEnableDialog(false);
          setSelectedUser(null);
        }}
      />
    </div>
  );
}
