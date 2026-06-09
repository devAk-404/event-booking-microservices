import { CalendarDays, CheckCircle2, Ticket, Users } from 'lucide-react';

import { MetricCard } from '../../components/cards/MetricCard';
import { ErrorState } from '../../components/common/ErrorState';
import { PageHeader } from '../../components/common/PageHeader';
import { SkeletonCard } from '../../components/common/SkeletonCard';

import { useAuth } from '../../context/AuthContext';

import { useSuperAdminDashboard } from '../../hooks/useSuperAdminDashboard';
import { useOrganizationDashboard } from '../../hooks/useOrganizationDashboard';

export function DashboardPage() {
  const { user } = useAuth();

  const isSuper = user?.role === 'SUPER_ADMIN';

  const superAdminQuery = useSuperAdminDashboard(isSuper);

  const organizationQuery = useOrganizationDashboard(!isSuper);

  const isLoading = isSuper
    ? superAdminQuery.isLoading
    : organizationQuery.isLoading;

  const isError = isSuper ? superAdminQuery.isError : organizationQuery.isError;

  const cards = isSuper
    ? [
        {
          label: 'Organizations',

          value: superAdminQuery.data?.userStats?.totalOrganizations ?? 0,

          icon: Users,

          trend: 'Registered tenants',
        },

        {
          label: 'Users',

          value: superAdminQuery.data?.userStats?.totalUsers ?? 0,

          icon: Users,

          trend: `${superAdminQuery.data?.userStats?.activeUsers ?? 0} active`,
        },

        {
          label: 'Events',

          value: superAdminQuery.data?.eventStats?.totalEvents ?? 0,

          icon: CalendarDays,

          trend: `${
            superAdminQuery.data?.eventStats?.publishedEvents ?? 0
          } published`,
        },

        {
          label: 'Bookings',

          value: superAdminQuery.data?.bookingStats?.totalBookings ?? 0,

          icon: Ticket,

          trend: `${
            superAdminQuery.data?.bookingStats?.confirmedBookings ?? 0
          } confirmed`,
        },

        {
          label: 'Organization Admins',

          value: superAdminQuery.data?.userStats?.totalOrgAdmins ?? 0,

          icon: Users,

          trend: 'Tenant admins',
        },

        {
          label: 'Available Seats',

          value: superAdminQuery.data?.eventStats?.availableSeats ?? 0,

          icon: CalendarDays,

          trend: `${
            superAdminQuery.data?.eventStats?.occupancyRate ?? 0
          }% occupied`,
        },

        {
          label: 'Reserved Bookings',

          value: superAdminQuery.data?.bookingStats?.reservedBookings ?? 0,

          icon: Ticket,

          trend: 'Awaiting confirmation',
        },

        {
          label: 'Cancelled Bookings',

          value: superAdminQuery.data?.bookingStats?.cancelledBookings ?? 0,

          icon: Ticket,

          trend: 'Historical cancellations',
        },
      ]
    : [
        {
          label: 'Users',

          value: organizationQuery.data?.userStats?.totalUsers ?? 0,

          icon: Users,

          trend: `${
            organizationQuery.data?.userStats?.activeUsers ?? 0
          } active`,
        },

        {
          label: 'Events',

          value: organizationQuery.data?.eventStats?.totalEvents ?? 0,

          icon: CalendarDays,

          trend: `${
            organizationQuery.data?.eventStats?.publishedEvents ?? 0
          } published`,
        },

        {
          label: 'Bookings',

          value: organizationQuery.data?.bookingStats?.totalBookings ?? 0,

          icon: Ticket,

          trend: `${
            organizationQuery.data?.bookingStats?.confirmedBookings ?? 0
          } confirmed`,
        },

        {
          label: 'Available Seats',

          value: organizationQuery.data?.eventStats?.availableSeats ?? 0,

          icon: CheckCircle2,

          trend: `${
            organizationQuery.data?.eventStats?.occupancyRate ?? 0
          }% occupied`,
        },

        {
          label: 'Inactive Users',

          value: organizationQuery.data?.userStats?.inactiveUsers ?? 0,

          icon: Users,

          trend: 'Need attention',
        },

        {
          label: 'Reserved Bookings',

          value: organizationQuery.data?.bookingStats?.reservedBookings ?? 0,

          icon: Ticket,

          trend: 'Pending confirmation',
        },

        {
          label: 'Cancelled Bookings',

          value: organizationQuery.data?.bookingStats?.cancelledBookings ?? 0,

          icon: Ticket,

          trend: 'Historical cancellations',
        },

        {
          label: 'Draft Events',

          value: organizationQuery.data?.eventStats?.draftEvents ?? 0,

          icon: CalendarDays,

          trend: 'Not published',
        },
      ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={isSuper ? 'Super Admin Dashboard' : 'Dashboard'}
        description="Operational view across events, bookings, organizations and platform activity."
      />

      {isError && (
        <ErrorState
          title="Dashboard metrics unavailable"
          message="One or more services failed to respond."
        />
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {isLoading
          ? Array.from({
              length: isSuper ? 8 : 4,
            }).map((_, index) => <SkeletonCard key={index} />)
          : cards.map((card) => <MetricCard key={card.label} {...card} />)}
      </div>
    </div>
  );
}
