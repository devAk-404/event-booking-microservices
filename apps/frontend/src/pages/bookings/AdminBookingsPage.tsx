import { Eye } from 'lucide-react';

import { Button } from '../../components/common/Button';
import { ErrorState } from '../../components/common/ErrorState';
import { PageHeader } from '../../components/common/PageHeader';
import { SkeletonTable } from '../../components/common/SkeletonTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { DataTable } from '../../components/tables/DataTable';

import { useAdminBookings } from '../../hooks/useAdminBoolking';

import type { AdminBooking } from '../../types';

import { formatDate } from '../../utils/format';
import { useState } from 'react';

export function AdminBookingsPage() {
  const [page, setPage] = useState(1);

  const query = useAdminBookings(page);

  return (
    <div className="space-y-6">
      <PageHeader
        title="All Bookings"
        description="Monitor bookings across all organizations."
      />

      {query.isLoading ? (
        <SkeletonTable />
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => query.refetch()} />
      ) : (
        <DataTable<AdminBooking>
          data={query.data?.bookings ?? []}
          columns={[
            {
              key: 'organization',
              header: 'Organization',
              render: (row) => (
                <span className="font-medium">{row.organizationName}</span>
              ),
            },

            {
              key: 'id',
              header: 'Booking ID',
              render: (row) => (
                <span className="font-mono text-xs">#{row.id.slice(0, 8)}</span>
              ),
            },

            {
              key: 'event',
              header: 'Event',
              render: (row) => (
                <span className="font-medium">{row.eventTitle}</span>
              ),
            },

            {
              key: 'user',
              header: 'Booked By',
              render: (row) => (
                <div>
                  <div className="font-medium">{row.userName}</div>

                  <div className="text-xs text-slate-500">{row.userEmail}</div>
                </div>
              ),
            },

            {
              key: 'status',
              header: 'Status',
              render: (row) => <StatusBadge status={row.status} />,
            },

            {
              key: 'updatedAt',
              header: 'Last Updated',
              render: (row) => formatDate(row.updatedAt),
            },

            {
              key: 'actions',
              header: 'Actions',
              render: (row) => (
                <div className="flex items-center justify-end gap-2 md:justify-start">
                  <Button
                    variant="secondary"
                    className="min-h-8 px-2 py-1"
                    title="View Booking"
                    onClick={() => {
                      // console.log(row.id);
                    }}
                  >
                    <Eye className="size-4" />
                  </Button>
                </div>
              ),
            },
          ]}
        />
      )}

      {query.data ? (
        <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white p-3 text-sm dark:border-slate-800 dark:bg-slate-900">
          <span className="text-slate-500">
            Showing {query.data.bookings.length} of {query.data.total} bookings
          </span>

          {/* <span className="text-slate-500">
                        Page{" "}
                        {
                            query.data.page
                        }{" "}
                        of{" "}
                        {
                            query.data
                                .totalPages
                        }
                    </span> */}

          <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white p-3 text-sm dark:border-slate-800 dark:bg-slate-900">
            <span className="text-slate-500">
              Page {query.data?.page ?? 1} of {query.data?.totalPages ?? 1}
            </span>

            <div className="flex gap-2">
              <Button
                variant="secondary"
                disabled={page === 1}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
              >
                Previous
              </Button>

              <Button
                variant="secondary"
                disabled={page === (query.data?.totalPages ?? 1)}
                onClick={() =>
                  setPage((current) =>
                    Math.min(query.data?.totalPages ?? 1, current + 1)
                  )
                }
              >
                Next
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
