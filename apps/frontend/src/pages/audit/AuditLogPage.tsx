import { useState } from 'react';
import { ErrorState } from '../../components/common/ErrorState';
import { PageHeader } from '../../components/common/PageHeader';
import { SkeletonTable } from '../../components/common/SkeletonTable';
import { DataTable } from '../../components/tables/DataTable';
import { useAuditLogs } from '../../hooks/useAuditLogs';
import type { AuditLog } from '../../types';
import { formatDate } from '../../utils/format';

export function AuditLogPage() {
  const [correlationId, setCorrelationId] = useState('');

  const [aggregateId, setAggregateId] = useState('');

  const [aggregateType, setAggregateType] = useState('');

  const [eventType, setEventType] = useState('');

  const query = useAuditLogs({
    correlationId: correlationId || undefined,

    aggregateId: aggregateId || undefined,

    aggregateType: aggregateType || undefined,

    eventType: eventType || undefined,

    limit: 100,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Audit Logs"
        description="Immutable business event trail for platform operations."
      />
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <input
          className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm shadow-sm dark:border-slate-800 dark:bg-slate-900"
          placeholder="Search Correlation ID"
          value={correlationId}
          onChange={(e) => setCorrelationId(e.target.value)}
        />

        <input
          className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm shadow-sm dark:border-slate-800 dark:bg-slate-900"
          placeholder="Search Aggregate ID"
          value={aggregateId}
          onChange={(e) => setAggregateId(e.target.value)}
        />

        <select
          className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm shadow-sm dark:border-slate-800 dark:bg-slate-900"
          value={aggregateType}
          onChange={(e) => setAggregateType(e.target.value)}
        >
          <option value="">All Aggregate Types</option>

          <option value="BOOKING">BOOKING</option>

          <option value="EVENT">EVENT</option>
        </select>

        <select
          className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm shadow-sm dark:border-slate-800 dark:bg-slate-900"
          value={eventType}
          onChange={(e) => setEventType(e.target.value)}
        >
          <option value="">All Event Types</option>

          <option value="BOOKING_CREATED">BOOKING_CREATED</option>

          <option value="BOOKING_CONFIRMED">BOOKING_CONFIRMED</option>

          <option value="BOOKING_CANCELLED">BOOKING_CANCELLED</option>

          <option value="EVENT_CREATED">EVENT_CREATED</option>

          <option value="EVENT_PUBLISHED">EVENT_PUBLISHED</option>

          <option value="EVENT_UPDATED">EVENT_UPDATED</option>
        </select>
      </div>
      {query.isLoading ? (
        <SkeletonTable />
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => query.refetch()} />
      ) : (
        <DataTable<AuditLog>
          data={query.data ?? []}
          getRowId={(row, index) =>
            row.id ?? row._id ?? row.eventId ?? String(index)
          }
          columns={[
            {
              key: 'eventType',
              header: 'Event Type',
              render: (row) => row.eventType,
            },
            {
              key: 'aggregateType',
              header: 'Aggregate Type',
              render: (row) => row.aggregateType,
            },
            {
              key: 'aggregateId',
              header: 'Aggregate Id',
              render: (row) => row.aggregateId,
            },
            {
              key: 'correlationId',
              header: 'Correlation Id',
              render: (row) => row.correlationId ?? 'None',
            },
            {
              key: 'timestamp',
              header: 'Timestamp',
              render: (row) => formatDate(row.createdAt),
            },
          ]}
        />
      )}
    </div>
  );
}
