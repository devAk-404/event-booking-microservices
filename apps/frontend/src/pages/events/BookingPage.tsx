import { ArrowLeft, CheckCircle2, XCircle } from 'lucide-react';
import { useState } from 'react';
// import { useParams } from "react-router-dom";
import { toast } from 'sonner';
import { Button } from '../../components/common/Button';
import { ErrorState } from '../../components/common/ErrorState';
import { PageHeader } from '../../components/common/PageHeader';
import { SkeletonCard } from '../../components/common/SkeletonCard';
import { Link, useParams } from 'react-router-dom';
import { StatusBadge } from '../../components/common/StatusBadge';
import { SeatGrid } from '../../components/seats/SeatGrid';
import {
  useCancelBooking,
  useConfirmBooking,
  useCreateBooking,
} from '../../hooks/useBookings';
import { useEvent } from '../../hooks/useEvents';
import type { BookingStatus, Seat } from '../../types';
import { ConfirmationDialog } from '../../components/common/ConfirmationDialog';
import { Loader2 } from 'lucide-react';

export function BookingPage() {
  const { id = '' } = useParams();
  const eventQuery = useEvent(id);
  const bookingMutation = useCreateBooking();
  const confirmMutation = useConfirmBooking();
  const cancelMutation = useCancelBooking();
  const [selectedSeat, setSelectedSeat] = useState<Seat | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const [dialogConfig, setDialogConfig] = useState<{
    type: 'confirm' | 'cancel';
  }>({
    type: 'confirm',
  });

  const isBookedSeat = selectedSeat?.status === 'BOOKED';

  if (eventQuery.isLoading) return <SkeletonCard />;
  if (eventQuery.isError || !eventQuery.data)
    return (
      <ErrorState
        error={eventQuery.error}
        onRetry={() => eventQuery.refetch()}
      />
    );

  const event = eventQuery.data;

  const currentSeat =
    event.seats?.find((seat) => seat.id === selectedSeat?.id) ?? null;

  const currentBookingId = currentSeat?.bookingId ?? null;

  const isAvailableSeat = currentSeat?.status === 'AVAILABLE';

  const isMyReservedSeat =
    currentSeat?.status === 'RESERVED' && currentSeat?.bookedByCurrentUser;

  const isMyConfirmedSeat =
    currentSeat?.status === 'BOOKED' && currentSeat?.bookedByCurrentUser;

  function openConfirmDialog() {
    setDialogConfig({ type: 'confirm' });
    setDialogOpen(true);
  }

  function openCancelDialog() {
    setDialogConfig({ type: 'cancel' });
    setDialogOpen(true);
  }

  async function handleDialogConfirm() {
    try {
      if (dialogConfig.type === 'confirm') {
        await confirm();
      } else {
        await cancel();
      }

      setDialogOpen(false);
    } catch {
      setDialogOpen(false);
    }
  }

  async function book() {
    if (!selectedSeat) {
      toast.warning('Select an available seat first');
      return;
    }

    try {
      setActionLoading(true);

      await bookingMutation.mutateAsync({
        eventId: event.id,
        seatId: selectedSeat.id,
      });

      await eventQuery.refetch();
    } catch {
      // handled globally
    } finally {
      setActionLoading(false);
    }
  }

  async function confirm() {
    if (!currentBookingId) {
      toast.warning('Booking not found');
      return;
    }

    try {
      setActionLoading(true);

      await confirmMutation.mutateAsync(currentBookingId);

      await eventQuery.refetch();
    } catch {
      // handled globally
    } finally {
      setActionLoading(false);
    }
  }

  async function cancel() {
    if (!currentBookingId) {
      toast.warning('Booking not found');
      return;
    }

    try {
      setActionLoading(true);

      await cancelMutation.mutateAsync(currentBookingId);

      await eventQuery.refetch();
    } catch {
      // handled globally
    } finally {
      setActionLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Book Seat"
        description={event.title}
        actions={
          <Button variant="secondary">
            <Link className="inline-flex items-center gap-2" to="/events">
              <ArrowLeft className="size-4" /> Back
            </Link>
          </Button>
        }
      />
      <section className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          {event.seats?.length ? (
            <SeatGrid
              seats={event.seats}
              selectedSeatId={selectedSeat?.id}
              onSelect={setSelectedSeat}
              readOnly={actionLoading}
            />
          ) : (
            <ErrorState
              title="Seat inventory unavailable"
              message="Seat selection requires the Event Service to expose real seat inventory over HTTP."
            />
          )}
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-lg font-bold dark:text-white">Booking summary</h2>
          <dl className="mt-5 space-y-4 text-sm">
            <div>
              <dt className="text-slate-500">Selected Seat</dt>
              <dd className="mt-1 font-semibold dark:text-white">
                {currentSeat?.seatNumber ?? 'None selected'}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Booking Status</dt>
              <dd className="mt-2">
                <StatusBadge
                  status={currentSeat?.bookingStatus ?? 'REQUESTED'}
                />
              </dd>
            </div>
          </dl>
          <div className="mt-6 grid min-h-[96px] gap-2 sm:grid-cols-3 lg:grid-cols-1">
            {actionLoading && (
              <Button disabled className="w-full">
                <Loader2 className="size-4 animate-spin" />
                Processing...
              </Button>
            )}
            {!actionLoading && !selectedSeat && (
              <Button disabled className="w-full">
                Select a seat
              </Button>
            )}

            {!actionLoading && isAvailableSeat && (
              <Button
                onClick={book}
                disabled={bookingMutation.isPending}
                className="w-full transition-all duration-300"
              >
                Book Seat
              </Button>
            )}

            {!actionLoading && isMyReservedSeat && (
              <div className="grid gap-2 animate-in fade-in duration-300">
                <Button
                  variant="secondary"
                  onClick={openConfirmDialog}
                  disabled={confirmMutation.isPending}
                >
                  <CheckCircle2 className="size-4" />
                  Confirm
                </Button>

                <Button
                  variant="danger"
                  onClick={openCancelDialog}
                  disabled={cancelMutation.isPending}
                >
                  <XCircle className="size-4" />
                  Cancel
                </Button>
              </div>
            )}

            {!actionLoading && isMyConfirmedSeat && (
              <Button disabled className="w-full">
                Booking Confirmed
              </Button>
            )}
          </div>
        </div>
      </section>

      <ConfirmationDialog
        open={dialogOpen}
        title={
          dialogConfig.type === 'confirm' ? 'Confirm Booking' : 'Cancel Booking'
        }
        description={
          dialogConfig.type === 'confirm'
            ? `Are you sure you want to confirm seat ${currentSeat?.seatNumber}?`
            : `Are you sure you want to cancel seat ${currentSeat?.seatNumber}?`
        }
        confirmText={
          dialogConfig.type === 'confirm' ? 'Yes, Confirm' : 'Yes, Cancel'
        }
        confirmVariant={
          dialogConfig.type === 'confirm' ? 'secondary' : 'danger'
        }
        loading={confirmMutation.isPending || cancelMutation.isPending}
        onConfirm={handleDialogConfirm}
        onCancel={() => setDialogOpen(false)}
      />
    </div>
  );
}
