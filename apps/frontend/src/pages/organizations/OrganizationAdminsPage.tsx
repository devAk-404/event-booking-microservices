import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Pencil, Plus, Power, Search, Shield } from 'lucide-react';

import { useMemo, useState } from 'react';

import { useForm } from 'react-hook-form';

import { Link, useParams } from 'react-router-dom';

import { z } from 'zod';

import { PageHeader } from '../../components/common/PageHeader';
import { Button } from '../../components/common/Button';
import { DataTable } from '../../components/tables/DataTable';
import { ErrorState } from '../../components/common/ErrorState';
import { SkeletonCard } from '../../components/common/SkeletonCard';
import { ConfirmationDialog } from '../../components/common/ConfirmationDialog';

import { TextField } from '../../components/forms/TextField';

import {
  useOrganizationAdmins,
  useCreateAdmin,
  useUpdateAdmin,
  useDisableAdmin,
  useEnableAdmin,
} from '../../hooks/useOrganizationAdmins';

import type { OrganizationAdmin } from '../../services/user.service';

const adminSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),

  email: z.string().email('Enter a valid email'),

  password: z
    .string()
    .min(6, 'Password must be at least 6 characters')
    .optional(),
});

type AdminFormValues = z.infer<typeof adminSchema>;

export function OrganizationAdminsPage() {
  const { organizationId = '' } = useParams();

  const adminsQuery = useOrganizationAdmins(organizationId);

  const createAdminMutation = useCreateAdmin();

  const updateAdminMutation = useUpdateAdmin();

  const disableAdminMutation = useDisableAdmin();

  const enableAdminMutation = useEnableAdmin();

  const [search, setSearch] = useState('');

  const [formOpen, setFormOpen] = useState(false);

  const [editingAdmin, setEditingAdmin] = useState<OrganizationAdmin | null>(
    null
  );

  const [selectedAdmin, setSelectedAdmin] = useState<OrganizationAdmin | null>(
    null
  );

  const [disableDialog, setDisableDialog] = useState(false);

  const [enableDialog, setEnableDialog] = useState(false);

  const form = useForm<AdminFormValues>({
    resolver: zodResolver(adminSchema),

    defaultValues: {
      name: '',
      email: '',
      password: '',
    },
  });

  const admins = useMemo(() => {
    if (!adminsQuery.data) {
      return [];
    }

    return adminsQuery.data.filter(
      (admin) =>
        admin.name.toLowerCase().includes(search.toLowerCase()) ||
        admin.email.toLowerCase().includes(search.toLowerCase())
    );
  }, [adminsQuery.data, search]);

  function openCreateForm() {
    setEditingAdmin(null);

    form.reset({
      name: '',
      email: '',
      password: '',
    });

    setFormOpen(true);
  }

  function openEditForm(admin: OrganizationAdmin) {
    setEditingAdmin(admin);

    form.reset({
      name: admin.name,

      email: admin.email,

      password: '',
    });

    setFormOpen(true);
  }

  function openDisableDialog(admin: OrganizationAdmin) {
    setSelectedAdmin(admin);

    setDisableDialog(true);
  }

  function openEnableDialog(admin: OrganizationAdmin) {
    setSelectedAdmin(admin);

    setEnableDialog(true);
  }

  const submitAdmin = form.handleSubmit(async (values) => {
    try {
      if (editingAdmin) {
        await updateAdminMutation.mutateAsync({
          id: editingAdmin.id,

          organizationId,

          data: {
            name: values.name,

            email: values.email,
          },
        });
      } else {
        await createAdminMutation.mutateAsync({
          name: values.name,

          email: values.email,

          password: values.password || '',

          role: 'ORG_ADMIN',

          organizationId,
        });
      }

      setFormOpen(false);

      form.reset();

      await adminsQuery.refetch();
    } catch {
      // handled globally
    }
  });

  const columns = [
    {
      key: 'admin',

      header: 'Administrator',

      render: (admin: OrganizationAdmin) => (
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-950">
            <Shield className="size-5 text-blue-600 dark:text-blue-400" />
          </div>

          <div>
            <div className="font-semibold text-slate-900 dark:text-white">
              {admin.name}
            </div>

            <div className="text-xs text-slate-500">{admin.email}</div>
          </div>
        </div>
      ),
    },

    {
      key: 'status',

      header: 'Status',

      render: (admin: OrganizationAdmin) => (
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            admin.isActive
              ? 'bg-emerald-100 text-emerald-700'
              : 'bg-rose-100 text-rose-700'
          }`}
        >
          {admin.isActive ? 'ACTIVE' : 'DISABLED'}
        </span>
      ),
    },

    {
      key: 'created',

      header: 'Created',

      render: (admin: OrganizationAdmin) =>
        new Date(admin.createdAt).toLocaleDateString(),
    },

    {
      key: 'actions',

      header: 'Actions',

      render: (admin: OrganizationAdmin) => (
        <td className="align-middle">
          <div className="flex items-center justify-center gap-2">
            <Button
              variant="secondary"
              className="px-3"
              onClick={() => openEditForm(admin)}
            >
              <Pencil className="size-4" />
            </Button>

            {admin.isActive ? (
              <Button
                variant="danger"
                className="px-3"
                onClick={() => openDisableDialog(admin)}
              >
                <Power className="size-4" />
              </Button>
            ) : (
              <Button className="px-3" onClick={() => openEnableDialog(admin)}>
                Enable
              </Button>
            )}
          </div>
        </td>
      ),
    },
  ];

  if (adminsQuery.isLoading) {
    return (
      <div className="space-y-4">
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  if (adminsQuery.isError) {
    return (
      <ErrorState
        error={adminsQuery.error}
        onRetry={() => adminsQuery.refetch()}
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Organization Admins"
        description="Manage organization administrators."
        actions={
          <div className="flex gap-2">
            <Button variant="secondary">
              <Link
                to="/organizations"
                className="inline-flex items-center gap-2"
              >
                <ArrowLeft className="size-4" />
                Back
              </Link>
            </Button>

            <Button onClick={openCreateForm}>
              <Plus className="size-4" />
              Add Admin
            </Button>
          </div>
        }
      />

      <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search admin by name or email..."
            className="h-11 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 dark:border-slate-700 dark:bg-slate-950"
          />
        </div>

        <DataTable columns={columns} data={admins} getRowId={(row) => row.id} />
      </div>

      {formOpen ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/60 p-4">
          <form
            onSubmit={submitAdmin}
            className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  {editingAdmin ? 'Edit Admin' : 'Create Admin'}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  {editingAdmin
                    ? 'Update administrator details.'
                    : 'Create a new organization administrator.'}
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
                label="Full Name"
                placeholder="John Doe"
                {...form.register('name')}
                error={form.formState.errors.name?.message}
              />

              <TextField
                label="Email"
                type="email"
                placeholder="admin@company.com"
                {...form.register('email')}
                error={form.formState.errors.email?.message}
              />

              {!editingAdmin && (
                <TextField
                  label="Password"
                  type="password"
                  placeholder="******"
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

              <Button type="submit" disabled={form.formState.isSubmitting}>
                {editingAdmin ? 'Update Admin' : 'Create Admin'}
              </Button>
            </div>
          </form>
        </div>
      ) : null}

      <ConfirmationDialog
        open={disableDialog}
        title="Disable Admin"
        description="This administrator will no longer be able to log in."
        confirmText="Disable"
        confirmVariant="danger"
        loading={disableAdminMutation.isPending}
        onCancel={() => setDisableDialog(false)}
        onConfirm={async () => {
          if (!selectedAdmin) {
            return;
          }

          await disableAdminMutation.mutateAsync({
            id: selectedAdmin.id,

            organizationId,
          });

          setDisableDialog(false);

          setSelectedAdmin(null);
        }}
      />

      <ConfirmationDialog
        open={enableDialog}
        title="Enable Admin"
        description="This administrator will regain access to the platform."
        confirmText="Enable"
        confirmVariant="primary"
        loading={enableAdminMutation.isPending}
        onCancel={() => setEnableDialog(false)}
        onConfirm={async () => {
          if (!selectedAdmin) {
            return;
          }

          await enableAdminMutation.mutateAsync({
            id: selectedAdmin.id,

            organizationId,
          });

          setEnableDialog(false);

          setSelectedAdmin(null);
        }}
      />
    </div>
  );
}
