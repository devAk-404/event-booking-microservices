import { useQuery } from '@tanstack/react-query';

import { fetchAdminBookings } from '../services/admin-booking.service';

export function useAdminBookings(page: number) {
  return useQuery({
    queryKey: ['admin-bookings', page],
    queryFn: () => fetchAdminBookings(page),
  });
}
