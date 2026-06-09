import { zodResolver } from '@hookform/resolvers/zod';
import { Building2, Pencil, Plus, Power, Search, Users } from 'lucide-react';

import { useNavigate } from 'react-router-dom';

import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { Button } from '../../components/common/Button';
import { ConfirmationDialog } from '../../components/common/ConfirmationDialog';
import { DataTable } from '../../components/tables/DataTable';
import { ErrorState } from '../../components/common/ErrorState';
import { PageHeader } from '../../components/common/PageHeader';
import { SkeletonCard } from '../../components/common/SkeletonCard';
import { TextField } from '../../components/forms/TextField';

import {
  useOrganizations,
  useCreateOrganization,
  useUpdateOrganization,
  useDisableOrganization,
  useEnableOrganization,
} from '../../hooks/useOrganization';

import type { Organization } from '../../types/index';

const organizationSchema = z.object({
  name: z.string().min(2, 'Organization name is required').max(255),
});

type OrganizationFormValues = z.infer<typeof organizationSchema>;

export function OrganizationsPage() {
  const navigate = useNavigate();

  const organizationsQuery = useOrganizations();

  const createMutation = useCreateOrganization();

  const updateMutation = useUpdateOrganization();

  const disableMutation = useDisableOrganization();

  const enableMutation = useEnableOrganization();

  const [search, setSearch] = useState('');

  const [formOpen, setFormOpen] = useState(false);

  const [editingOrg, setEditingOrg] = useState<Organization | null>(null);

  const [selectedOrgId, setSelectedOrgId] = useState<string | null>(null);

  const [disableDialog, setDisableDialog] = useState(false);

  const [enableDialog, setEnableDialog] = useState(false);

  const form = useForm<OrganizationFormValues>({
    resolver: zodResolver(organizationSchema),
    defaultValues: {
      name: '',
    },
  });

  const organizations = useMemo(() => {
    if (!organizationsQuery.data) return [];

    return organizationsQuery.data.filter((org) =>
      org.name.toLowerCase().includes(search.toLowerCase())
    );
  }, [organizationsQuery.data, search]);

  function openCreateForm() {
    setEditingOrg(null);

    form.reset({
      name: '',
    });

    setFormOpen(true);
  }

  function openEditForm(organization: Organization) {
    setEditingOrg(organization);

    form.reset({
      name: organization.name,
    });

    setFormOpen(true);
  }

  const submitForm = form.handleSubmit(async (values) => {
    try {
      if (editingOrg) {
        await updateMutation.mutateAsync({
          id: editingOrg.id,
          payload: values,
        });
      } else {
        await createMutation.mutateAsync(values);
      }

      setFormOpen(false);

      await organizationsQuery.refetch();
    } catch {
      //
    }
  });

  const columns = [
    {
      key: 'organization',
      header: 'Organization',
      render: (org: Organization) => (
        <div
          className="group flex cursor-pointer items-center gap-3"
          onClick={() => navigate(`/organizations/${org.id}/admins`)}
        >
          <Building2 className="size-5 text-blue-500" />

          <div className="flex flex-col">
            <span
              className="
            font-medium
            text-slate-900
            transition-colors
            group-hover:text-blue-600
            dark:text-white
          "
            >
              {org.name}
            </span>

            <span
              className="
            h-[2px]
            w-0
            rounded-full
            bg-blue-500
            transition-all
            duration-300
            group-hover:w-full
          "
            />
          </div>
        </div>
      ),
    },
    {
      key: 'users',
      header: 'Users',
      render: (org: Organization) => (
        <div className="flex items-center gap-2">
          <Users className="size-4" />
          {org._count?.users ?? 0}
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (org: Organization) => (
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            org.isActive
              ? 'bg-emerald-100 text-emerald-700'
              : 'bg-rose-100 text-rose-700'
          }`}
        >
          {org.isActive ? 'ACTIVE' : 'DISABLED'}
        </span>
      ),
    },
    {
      key: 'created',
      header: 'Created',
      render: (org: Organization) =>
        new Date(org.createdAt).toLocaleDateString(),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (org: Organization) => (
        <td className="align-middle">
          <div className="flex items-center justify-center gap-2">
            <Button
              variant="secondary"
              className="h-9 px-3"
              onClick={() => openEditForm(org)}
            >
              <Pencil className="size-4" />
            </Button>

            {org.isActive ? (
              <Button
                variant="danger"
                className="h-9 px-3"
                onClick={() => {
                  setSelectedOrgId(org.id);

                  setDisableDialog(true);
                }}
              >
                <Power className="size-4" />
              </Button>
            ) : (
              <Button
                className="h-9 px-3"
                onClick={() => {
                  setSelectedOrgId(org.id);

                  setEnableDialog(true);
                }}
              >
                Enable
              </Button>
            )}
          </div>
        </td>
      ),
    },
  ];

  if (organizationsQuery.isLoading) {
    return (
      <div className="space-y-4">
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  if (organizationsQuery.isError) {
    return (
      <ErrorState
        error={organizationsQuery.error}
        onRetry={() => organizationsQuery.refetch()}
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Organizations"
        description="Manage tenants across the platform."
        actions={
          <Button onClick={openCreateForm}>
            <Plus className="size-4" />
            Create Organization
          </Button>
        }
      />

      <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="relative mb-4">
          <Search className="absolute left-3 top-3 size-4 text-slate-400" />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search organizations..."
            className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-10 pr-3 text-sm outline-none focus:border-blue-500 dark:border-slate-800 dark:bg-slate-950"
          />
        </div>

        <DataTable columns={columns} data={organizations} />
      </div>

      {formOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4">
          <form
            onSubmit={submitForm}
            className="w-full max-w-lg rounded-lg border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">
                {editingOrg ? 'Edit Organization' : 'Create Organization'}
              </h2>

              <Button
                type="button"
                variant="ghost"
                onClick={() => setFormOpen(false)}
              >
                Close
              </Button>
            </div>

            <div className="mt-5">
              <TextField
                label="Organization Name"
                {...form.register('name')}
                error={form.formState.errors.name?.message}
              />
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setFormOpen(false)}
              >
                Cancel
              </Button>

              <Button type="submit" disabled={form.formState.isSubmitting}>
                {editingOrg ? 'Update' : 'Create'}
              </Button>
            </div>
          </form>
        </div>
      )}

      <ConfirmationDialog
        open={disableDialog}
        title="Disable Organization"
        description="Disabling an organization will disable all users belonging to it."
        confirmText="Disable"
        confirmVariant="danger"
        loading={disableMutation.isPending}
        onCancel={() => setDisableDialog(false)}
        onConfirm={async () => {
          if (!selectedOrgId) return;

          await disableMutation.mutateAsync(selectedOrgId);

          setDisableDialog(false);
        }}
      />

      <ConfirmationDialog
        open={enableDialog}
        title="Enable Organization"
        description="Enable this organization?"
        confirmText="Enable"
        loading={enableMutation.isPending}
        onCancel={() => setEnableDialog(false)}
        onConfirm={async () => {
          if (!selectedOrgId) return;

          await enableMutation.mutateAsync(selectedOrgId);

          setEnableDialog(false);
        }}
      />
    </div>
  );
}
