import { BarChart3, CalendarDays, CheckCircle2, Ticket } from 'lucide-react';
import { MetricCard } from '../../components/cards/MetricCard';
import { UtilizationWidget } from '../../components/charts/UtilizationWidget';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { PageHeader } from '../../components/common/PageHeader';
import { SkeletonCard } from '../../components/common/SkeletonCard';
import { useDashboardMetrics } from '../../hooks/useDashboardMetrics';

export function OrganizationDashboardPage() {
  const { metrics, isLoading, isError } = useDashboardMetrics();
  const cards = [
    { label: 'Total Events', value: metrics.totalEvents, icon: CalendarDays },
    {
      label: 'Published Events',
      value: metrics.publishedEvents,
      icon: CheckCircle2,
    },
    { label: 'Bookings', value: metrics.totalBookings, icon: Ticket },
    {
      label: 'Seat Utilization',
      value: `${metrics.seatUtilization}%`,
      icon: BarChart3,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Organization Dashboard"
        description="Performance snapshot for your organization's event catalog and seat inventory."
      />
      {isError ? (
        <ErrorState
          title="Organization metrics unavailable"
          message="The Event or Booking service did not respond."
        />
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {isLoading
          ? Array.from({ length: 4 }).map((_, index) => (
              <SkeletonCard key={index} />
            ))
          : cards.map((card) => <MetricCard key={card.label} {...card} />)}
      </div>
      <div className="grid gap-4 lg:grid-cols-[1fr_0.8fr]">
        <UtilizationWidget value={metrics.seatUtilization} />
        <EmptyState
          title="Readiness analytics unavailable"
          description="No organization analytics endpoint is exposed by the backend contracts."
        />
      </div>
    </div>
  );
}
