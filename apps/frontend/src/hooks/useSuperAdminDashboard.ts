import { useQuery } from '@tanstack/react-query';

import {
  fetchBookingStats,
  fetchEventStats,
  fetchUserStats,
} from '../services/dashboard.service';
import { SuperAdminDashboard } from '../types';

export function useSuperAdminDashboard(enabled = true) {
  return useQuery({
    queryKey: ['super-admin-dashboard'],

    enabled,

    queryFn: async () => {
      const [userStats, eventStats, bookingStats] = await Promise.all([
        fetchUserStats(),
        fetchEventStats(),
        fetchBookingStats(),
      ]);

      return {
        userStats,
        eventStats,
        bookingStats,
      };
    },
  });
}
