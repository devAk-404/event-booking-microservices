import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Button } from '../../components/common/Button';
import { ErrorState } from '../../components/common/ErrorState';
import { PageHeader } from '../../components/common/PageHeader';
import { SkeletonCard } from '../../components/common/SkeletonCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { SeatGrid } from '../../components/seats/SeatGrid';
import { useAuth } from '../../context/AuthContext';
import { useEvent } from '../../hooks/useEvents';
import { formatDate } from '../../utils/format';

export function EventDetailsPage() {
  const { id = '' } = useParams();
  const { user } = useAuth();
  const query = useEvent(id);

  if (query.isLoading) return <SkeletonCard />;
  if (query.isError || !query.data)
    return <ErrorState error={query.error} onRetry={() => query.refetch()} />;

  const event = query.data;
  const readOnly = user?.role !== 'CUSTOMER';

  return (
    <div className="space-y-6">
      <PageHeader
        title={event.title}
        description={event.description ?? ''}
        actions={
          <Button variant="secondary">
            <Link className="inline-flex items-center gap-2" to="/events">
              <ArrowLeft className="size-4" /> Back
            </Link>
          </Button>
        }
      />
      <section className="grid gap-4 lg:grid-cols-[1fr_1.2fr]">
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-start justify-between">
            <h2 className="text-lg font-bold dark:text-white">Event details</h2>
            <StatusBadge status={event.status} />
          </div>
          <dl className="mt-5 space-y-4 text-sm">
            <div>
              <dt className="text-slate-500">Venue</dt>
              <dd className="mt-1 font-semibold dark:text-white">
                {event.venue}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Start Date</dt>
              <dd className="mt-1 font-semibold dark:text-white">
                {formatDate(event.startDate)}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">End Date</dt>
              <dd className="mt-1 font-semibold dark:text-white">
                {formatDate(event.endDate)}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Inventory</dt>
              <dd className="mt-1 font-semibold dark:text-white">
                {event.availableSeats} of {event.totalSeats} seats available
              </dd>
            </div>
          </dl>
          {!readOnly ? (
            <Button className="mt-6 w-full">
              <Link to={`/events/${event.id}/book`}>Book Seat</Link>
            </Button>
          ) : null}
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-5 text-lg font-bold dark:text-white">Seat map</h2>
          {event.seats?.length ? (
            <SeatGrid seats={event.seats} readOnly={readOnly} />
          ) : (
            <ErrorState
              title="Seat inventory unavailable"
              message="The current Event Service HTTP contract does not return seat inventory for event details."
            />
          )}
        </div>
      </section>
    </div>
  );
}
