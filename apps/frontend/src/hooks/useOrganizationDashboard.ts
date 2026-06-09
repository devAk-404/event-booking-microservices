import { useQueries } from '@tanstack/react-query';

import {
  fetchOrganizationBookingStats,
  fetchOrganizationEventStats,
  fetchOrganizationUserStats,
} from '../services/dashboard.service';

export function useOrganizationDashboard(enabled = true) {
  const results = useQueries({
    queries: [
      {
        queryKey: ['organization-user-stats'],

        queryFn: fetchOrganizationUserStats,

        enabled,
      },

      {
        queryKey: ['organization-event-stats'],

        queryFn: fetchOrganizationEventStats,

        enabled,
      },

      {
        queryKey: ['organization-booking-stats'],

        queryFn: fetchOrganizationBookingStats,

        enabled,
      },
    ],
  });

  const [userStats, eventStats, bookingStats] = results;

  return {
    data: {
      userStats: userStats.data,
      eventStats: eventStats.data,
      bookingStats: bookingStats.data,
    },

    isLoading: results.some((query) => query.isLoading),

    isError: results.some((query) => query.isError),

    errors: results.map((query) => query.error).filter(Boolean),
  };
}
