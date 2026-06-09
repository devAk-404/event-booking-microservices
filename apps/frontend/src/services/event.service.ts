import { apiClient, unwrap } from '../api/client';
import type { Event, EventStatus, PaginatedEvents } from '../types';

export interface EventFilters {
  search?: string;
  status?: EventStatus | 'ALL';
  page?: number;
  limit?: number;
}

export type CreateEventPayload = {
  title: string;
  description?: string;
  venue: string;
  startDate: string;
  endDate: string;
  totalSeats: number;
};

export type UpdateEventPayload = Partial<
  Omit<CreateEventPayload, 'totalSeats'>
>;

function eventParams(filters?: EventFilters) {
  return {
    ...filters,
    status: filters?.status === 'ALL' ? undefined : filters?.status,
  };
}

export async function fetchEvents(params?: EventFilters) {
  return unwrap<PaginatedEvents>(
    await apiClient.get('/events', { params: eventParams(params) })
  );
}

export async function fetchEvent(id: string) {
  return unwrap<Event>(await apiClient.get(`/events/${id}`));
}

export async function createEvent(payload: CreateEventPayload) {
  return unwrap<Event>(await apiClient.post('/events', payload));
}

export async function updateEvent(id: string, payload: UpdateEventPayload) {
  return unwrap<Event>(await apiClient.patch(`/events/${id}`, payload));
}

export async function deleteEvent(id: string) {
  return unwrap<{ message?: string }>(await apiClient.delete(`/events/${id}`));
}

export async function updateEventStatus(id: string, status: EventStatus) {
  return unwrap<Event>(
    await apiClient.patch(`/events/${id}/status`, { status })
  );
}

export async function publishEvent(id: string) {
  return updateEventStatus(id, 'PUBLISHED');
}
