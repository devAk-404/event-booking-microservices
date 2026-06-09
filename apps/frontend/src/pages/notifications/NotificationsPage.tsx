import { useState } from 'react';
import { ErrorState } from '../../components/common/ErrorState';
import { PageHeader } from '../../components/common/PageHeader';
import { SkeletonTable } from '../../components/common/SkeletonTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { DataTable } from '../../components/tables/DataTable';
import { useNotifications } from '../../hooks/useNotifications';
import type { NotificationItem } from '../../types';
import { formatDate } from '../../utils/format';

export function NotificationsPage() {
  const [correlationId, setCorrelationId] = useState('');

  const [aggregateId, setAggregateId] = useState('');

  const [aggregateType, setAggregateType] = useState('');

  const [eventType, setEventType] = useState('');

  const [status, setStatus] = useState('ALL');

  const query = useNotifications({
    correlationId: correlationId || undefined,

    aggregateId: aggregateId || undefined,

    aggregateType: aggregateType || undefined,

    eventType: eventType || undefined,

    status,
    limit: 100,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        description="Delivery state for notification service messages."
      />
      <div className="grid gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-2 xl:grid-cols-5 dark:border-slate-800 dark:bg-slate-900">
        <input
          className="h-10 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-800 dark:bg-slate-950"
          placeholder="Correlation ID"
          value={correlationId}
          onChange={(e) => setCorrelationId(e.target.value)}
        />

        <input
          className="h-10 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-800 dark:bg-slate-950"
          placeholder="Aggregate ID"
          value={aggregateId}
          onChange={(e) => setAggregateId(e.target.value)}
        />

        <select
          className="h-10 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-800 dark:bg-slate-950 dark:text-white"
          value={aggregateType}
          onChange={(e) => setAggregateType(e.target.value)}
        >
          <option value="">All Aggregate Types</option>

          <option value="BOOKING">BOOKING</option>

          <option value="EVENT">EVENT</option>
        </select>

        <select
          className="h-10 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-800 dark:bg-slate-950 dark:text-white"
          value={eventType}
          onChange={(e) => setEventType(e.target.value)}
        >
          <option value="">All Event Types</option>

          <option value="BOOKING_CREATED">BOOKING_CREATED</option>

          <option value="BOOKING_CONFIRMED">BOOKING_CONFIRMED</option>

          <option value="BOOKING_CANCELLED">BOOKING_CANCELLED</option>

          <option value="EVENT_CREATED">EVENT_CREATED</option>

          <option value="EVENT_UPDATED">EVENT_UPDATED</option>

          <option value="EVENT_PUBLISHED">EVENT_PUBLISHED</option>
        </select>

        <select
          className="h-10 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-800 dark:bg-slate-950 dark:text-white"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="ALL">All Statuses</option>

          <option value="PENDING">PENDING</option>

          <option value="SENT">SENT</option>

          <option value="FAILED">FAILED</option>
        </select>
      </div>
      {query.isLoading ? (
        <SkeletonTable />
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => query.refetch()} />
      ) : (
        <DataTable<NotificationItem>
          data={query.data ?? []}
          getRowId={(row, index) =>
            row.id ?? row._id ?? row.eventId ?? String(index)
          }
          columns={[
            {
              key: 'correlationId',
              header: 'Correlation ID',

              render: (row) => (
                <span className="font-mono text-xs">
                  {row.correlationId ?? '-'}
                </span>
              ),
            },
            {
              key: 'eventType',
              header: 'Event Type',
              render: (row) => row.eventType,
            },
            {
              key: 'status',
              header: 'Status',
              render: (row) => <StatusBadge status={row.status} />,
            },
            {
              key: 'aggregate',
              header: 'Aggregate',
              render: (row) => `${row.aggregateType}:${row.aggregateId}`,
            },
            {
              key: 'createdAt',
              header: 'Created At',
              render: (row) => formatDate(row.createdAt),
            },
          ]}
        />
      )}
    </div>
  );
}
