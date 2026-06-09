import { useQuery } from '@tanstack/react-query';
import { fetchEvent, fetchEvents } from '../services/event.service';
import type { EventFilters } from '../services/event.service';

export function useEvents(filters?: EventFilters) {
  return useQuery({
    queryKey: ['events', filters],
    queryFn: () => fetchEvents(filters),
  });
}

export function useEvent(id: string) {
  return useQuery({
    queryKey: ['events', id],
    queryFn: () => fetchEvent(id),
    enabled: Boolean(id),
  });
}
