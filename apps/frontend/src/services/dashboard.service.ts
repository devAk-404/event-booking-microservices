import { apiClient, unwrap } from '../api/client';

import { BookingStats, EventStats, UserStats } from '../types';

/**
 * Super Admin
 */

export async function fetchUserStats(): Promise<UserStats> {
  return unwrap<UserStats>(await apiClient.get('/users/stats'));
}

export async function fetchEventStats(): Promise<EventStats> {
  return unwrap<EventStats>(await apiClient.get('/events/stats'));
}

export async function fetchBookingStats(): Promise<BookingStats> {
  return unwrap<BookingStats>(await apiClient.get('/bookings/stats'));
}

/**
 * Organization Admin
 */

export async function fetchOrganizationUserStats(): Promise<UserStats> {
  return unwrap<UserStats>(await apiClient.get('/users/organization/stats'));
}

export async function fetchOrganizationEventStats(): Promise<EventStats> {
  return unwrap<EventStats>(await apiClient.get('/events/organization/stats'));
}

export async function fetchOrganizationBookingStats(): Promise<BookingStats> {
  return unwrap<BookingStats>(
    await apiClient.get('/bookings/organization/stats')
  );
}
