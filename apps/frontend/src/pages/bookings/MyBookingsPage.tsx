import { Eye, Info, XCircle } from 'lucide-react';
import { useState } from 'react';
import { ConfirmationDialog } from '../../components/common/ConfirmationDialog';
import { Button } from '../../components/common/Button';
import { ErrorState } from '../../components/common/ErrorState';
import { PageHeader } from '../../components/common/PageHeader';
import { SkeletonTable } from '../../components/common/SkeletonTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { DataTable } from '../../components/tables/DataTable';
import { useBookings, useCancelBooking } from '../../hooks/useBookings';
import type { Booking } from '../../types';
import { formatDate } from '../../utils/format';

export function MyBookingsPage() {
  const query = useBookings();
  const cancelMutation = useCancelBooking();
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(
    null
  );
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);

  function openCancelDialog(bookingId: string) {
    setSelectedBookingId(bookingId);
    setCancelDialogOpen(true);
  }

  async function handleCancelBooking() {
    if (!selectedBookingId) return;

    try {
      await cancelMutation.mutateAsync(selectedBookingId);
      setCancelDialogOpen(false);
      setSelectedBookingId(null);
    } catch {
      setCancelDialogOpen(false);
    }
  }

  return (
    <>
      <div className="space-y-6">
        <PageHeader
          title="My Bookings"
          description="Track booking requests, reservations, confirmations, and cancellations."
        />
        {query.isLoading ? (
          <SkeletonTable />
        ) : query.isError ? (
          <ErrorState error={query.error} onRetry={() => query.refetch()} />
        ) : (
          <DataTable<Booking>
            data={query.data ?? []}
            columns={[
              {
                key: 'id',
                header: 'Booking ID',
                render: (row) => (
                  <span className="font-mono text-xs">
                    #{row.id.slice(0, 8)}
                  </span>
                ),
              },
              {
                key: 'event',
                header: 'Event',
                render: (row) => (
                  <span className="font-medium">
                    {row.eventTitle ?? row.eventId}
                  </span>
                ),
              },
              {
                key: 'seat',
                header: 'Seat',
                render: (row) => (
                  <span className="font-medium">
                    {row.seatNumber ?? row.seatId}
                  </span>
                ),
              },
              {
                key: 'status',
                header: 'Status',
                render: (row) => <StatusBadge status={row.status} />,
              },
              {
                key: 'createdAt',
                header: 'Created At',
                render: (row) => formatDate(row.createdAt),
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
                    >
                      <Eye className="size-4" />
                    </Button>

                    <Button
                      variant="danger"
                      className="min-h-8 px-2 py-1"
                      disabled={
                        row.status === 'CONFIRMED' ||
                        row.status === 'CANCELLED' ||
                        cancelMutation.isPending
                      }
                      onClick={() => openCancelDialog(row.id)}
                      title={
                        row.status === 'CONFIRMED'
                          ? 'Cancellation is not allowed for confirmed bookings'
                          : row.status === 'CANCELLED'
                            ? 'Booking already cancelled'
                            : 'Cancel Booking'
                      }
                    >
                      <XCircle className="size-4" />
                    </Button>

                    {row.status === 'CONFIRMED' && (
                      <div className="group relative">
                        <Info className="size-4 cursor-help text-amber-500" />

                        <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 hidden w-64 -translate-x-1/2 rounded-md border border-slate-200 bg-white p-2 text-xs text-slate-700 shadow-lg group-hover:block dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                          Cancellation is not allowed for confirmed bookings.
                        </div>
                      </div>
                    )}
                  </div>
                ),
              },
            ]}
          />
        )}
      </div>
      <ConfirmationDialog
        open={cancelDialogOpen}
        title="Cancel Booking"
        description="Are you sure you want to cancel this booking?"
        confirmText="Yes, Cancel"
        confirmVariant="danger"
        loading={cancelMutation.isPending}
        onConfirm={handleCancelBooking}
        onCancel={() => {
          setCancelDialogOpen(false);
          setSelectedBookingId(null);
        }}
      />
    </>
  );
}
