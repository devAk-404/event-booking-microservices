import { apiClient, unwrap } from '../api/client';
import type { Booking } from '../types';

export async function fetchBookings() {
  return unwrap<Booking[]>(await apiClient.get('/bookings/me'));
}

export async function fetchBooking(id: string) {
  return unwrap<Booking>(await apiClient.get(`/bookings/${id}`));
}

export async function createBooking(payload: {
  eventId: string;
  seatId: string;
}) {
  return unwrap<Booking>(await apiClient.post('/bookings', payload));
}

export async function confirmBooking(id: string) {
  return unwrap<Booking>(await apiClient.patch(`/bookings/${id}/confirm`));
}

export async function cancelBooking(id: string) {
  return unwrap<Booking>(await apiClient.patch(`/bookings/${id}/cancel`));
}
