import { apiClient, unwrap } from '../api/client';
import type { AdminBookingsResponse } from '../types';

/**
 * SUPER ADMIN
 */
export async function fetchAdminBookings(page = 1) {
  return unwrap<AdminBookingsResponse>(
    await apiClient.get(`/bookings/admin/all?page=${page}`)
  );
}
