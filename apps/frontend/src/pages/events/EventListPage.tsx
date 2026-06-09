import { zodResolver } from '@hookform/resolvers/zod';
import { Edit, Eye, Send, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { z } from 'zod';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { PageHeader } from '../../components/common/PageHeader';
import { SkeletonCard } from '../../components/common/SkeletonCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { TextField } from '../../components/forms/TextField';
import { useAuth } from '../../context/AuthContext';
import { useEvents } from '../../hooks/useEvents';
import {
  createEvent,
  deleteEvent,
  publishEvent,
  updateEvent,
} from '../../services/event.service';
import type { Event, EventStatus } from '../../types';
import { formatDate } from '../../utils/format';
import { LoadingButton } from '../../components/common/LoadingButton';

const eventFormSchema = z
  .object({
    title: z.string().min(3).max(255),
    description: z.string().optional(),
    venue: z.string().min(2).max(255),
    startDate: z.string().min(1),
    endDate: z.string().min(1),
    totalSeats: z.number().int().positive().optional(),
  })
  .refine((data) => new Date(data.startDate) < new Date(data.endDate), {
    message: 'End date must be after start date',
    path: ['endDate'],
  });

type EventFormValues = z.infer<typeof eventFormSchema>;

function toDateInput(value?: string) {
  return value ? new Date(value).toISOString().slice(0, 16) : '';
}

export function EventListPage() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<EventStatus | 'ALL'>('ALL');
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const [publishingId, setPublishingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const { user } = useAuth();
  const isOrgAdmin = user?.role === 'ORG_ADMIN';

  const isSuperAdmin = user?.role === 'SUPER_ADMIN';
  const query = useEvents({ search, status, page });
  const events = query.data?.events ?? [];
  const pagedEvents = useMemo(() => events, [events]);
  const totalPages = query.data?.totalPages ?? 1;
  const form = useForm<EventFormValues>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: {
      title: '',
      description: '',
      venue: '',
      startDate: '',
      endDate: '',
      totalSeats: 1,
    },
  });

  function openCreateForm() {
    if (!isOrgAdmin) return;

    setEditingEvent(null);

    form.reset({
      title: '',
      description: '',
      venue: '',
      startDate: '',
      endDate: '',
      totalSeats: 1,
    });

    setFormOpen(true);
  }

  function openEditForm(event: Event) {
    if (!isOrgAdmin) return;

    setEditingEvent(event);

    form.reset({
      title: event.title,
      description: event.description ?? '',
      venue: event.venue,
      startDate: toDateInput(event.startDate),
      endDate: toDateInput(event.endDate),
      totalSeats: event.totalSeats,
    });

    setFormOpen(true);
  }

  const submitEvent = form.handleSubmit(async (values) => {
    try {
      const payload = {
        title: values.title,
        description: values.description || undefined,
        venue: values.venue,
        startDate: new Date(values.startDate).toISOString(),
        endDate: new Date(values.endDate).toISOString(),
      };

      if (editingEvent) {
        await updateEvent(editingEvent.id, payload);
        toast.success('Event updated');
      } else {
        await createEvent({ ...payload, totalSeats: values.totalSeats ?? 1 });
        toast.success('Event created');
      }

      setFormOpen(false);
      await query.refetch();
    } catch {
      // Axios interceptor surfaces the backend message.
    }
  });

  async function handlePublish(eventId: string) {
    try {
      setPublishingId(eventId);

      await publishEvent(eventId);

      await query.refetch();

      toast.success('Event published');
    } finally {
      setPublishingId(null);
    }
  }

  async function handleDelete(eventId: string) {
    try {
      setDeletingId(eventId);

      await deleteEvent(eventId);

      await query.refetch();

      toast.success('Event deleted');
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Events"
        description="Browse published events, inspect seat inventory, and manage admin actions."
        actions={
          isOrgAdmin ? (
            <Button onClick={openCreateForm}>Create Event</Button>
          ) : undefined
        }
      />
      <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm sm:flex-row dark:border-slate-800 dark:bg-slate-900">
        <input
          className="h-10 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm outline-none focus:border-blue-500 dark:border-slate-800 dark:bg-slate-950"
          placeholder="Search title or venue"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <select
          className="h-10 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-800 dark:bg-slate-950 dark:text-white"
          value={status}
          onChange={(event) =>
            setStatus(event.target.value as EventStatus | 'ALL')
          }
        >
          <option value="ALL">All statuses</option>
          <option value="PUBLISHED">Published</option>
          <option value="DRAFT">Draft</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>
      {query.isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <SkeletonCard key={index} />
          ))}
        </div>
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => query.refetch()} />
      ) : pagedEvents.length ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {pagedEvents.map((event) => (
            <article
              key={event.id}
              className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-950 dark:text-white">
                    {event.title}
                  </h2>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    {event.venue}
                  </p>
                </div>
                <StatusBadge status={event.status} />
              </div>
              <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <dt className="text-slate-500">Date</dt>
                  <dd className="mt-1 font-semibold text-slate-900 dark:text-white">
                    {formatDate(event.startDate)}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Available</dt>
                  <dd className="mt-1 font-semibold text-slate-900 dark:text-white">
                    {event.availableSeats} seats
                  </dd>
                </div>
              </dl>
              <div className="mt-5 flex flex-wrap gap-2">
                <Button variant="secondary" className="px-3">
                  <Link
                    className="inline-flex items-center gap-2"
                    to={`/events/${event.id}`}
                  >
                    <Eye className="size-4" /> View Details
                  </Link>
                </Button>
                {!isSuperAdmin && (
                  <Button className="px-3">
                    <Link to={`/events/${event.id}/book`}>Book Seat</Link>
                  </Button>
                )}
                {isOrgAdmin ? (
                  <>
                    <Button
                      variant="ghost"
                      className="px-3"
                      onClick={() => openEditForm(event)}
                    >
                      <Edit className="size-4" /> Edit Event
                    </Button>
                    <LoadingButton
                      variant="secondary"
                      className="px-3"
                      isLoading={publishingId === event.id}
                      loadingText="Publishing..."
                      onClick={() => void handlePublish(event.id)}
                      icon={<Send className="size-4" />}
                    >
                      Publish Event
                    </LoadingButton>
                    <LoadingButton
                      variant="danger"
                      className="px-3"
                      isLoading={deletingId === event.id}
                      loadingText="Deleting..."
                      onClick={() => void handleDelete(event.id)}
                      icon={<Trash2 className="size-4" />}
                    >
                      Delete Event
                    </LoadingButton>
                  </>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No events found"
          description="Try a different search or status filter."
        />
      )}
      <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white p-3 text-sm dark:border-slate-800 dark:bg-slate-900">
        <span className="text-slate-500">
          Page {page} of {totalPages}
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
            disabled={page === totalPages}
            onClick={() =>
              setPage((current) => Math.min(totalPages, current + 1))
            }
          >
            Next
          </Button>
        </div>
      </div>
      {formOpen ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-4">
          <form
            className="w-full max-w-2xl rounded-lg border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-slate-900"
            onSubmit={submitEvent}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-950 dark:text-white">
                  {editingEvent ? 'Edit Event' : 'Create Event'}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Fields match the Event Service validation contract.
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
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <TextField
                label="Title"
                {...form.register('title')}
                error={form.formState.errors.title?.message}
              />
              <TextField
                label="Venue"
                {...form.register('venue')}
                error={form.formState.errors.venue?.message}
              />
              <TextField
                label="Start Date"
                type="datetime-local"
                {...form.register('startDate')}
                error={form.formState.errors.startDate?.message}
              />
              <TextField
                label="End Date"
                type="datetime-local"
                {...form.register('endDate')}
                error={form.formState.errors.endDate?.message}
              />
              {!editingEvent ? (
                <TextField
                  label="Total Seats"
                  type="number"
                  min={1}
                  {...form.register('totalSeats', { valueAsNumber: true })}
                  error={form.formState.errors.totalSeats?.message}
                />
              ) : null}
              <TextField
                label="Description"
                className="sm:col-span-2"
                {...form.register('description')}
                error={form.formState.errors.description?.message}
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
              <LoadingButton
                type="submit"
                isLoading={form.formState.isSubmitting}
                loadingText={
                  editingEvent ? 'Updating Event...' : 'Creating Event...'
                }
              >
                {editingEvent ? 'Update Event' : 'Create Event'}
              </LoadingButton>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
