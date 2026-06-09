import { useQuery } from '@tanstack/react-query';
import { fetchNotifications } from '../services/notification.service';

export function useNotifications(
  filters?: {
    correlationId?: string;
    aggregateId?: string;
    aggregateType?: string;
    eventType?: string;
    status?: string;
    limit?: number;
  },
  options?: { enabled?: boolean }
) {
  return useQuery({
    queryKey: ['notifications', filters],
    queryFn: () => fetchNotifications(filters),
    enabled: options?.enabled ?? true,
  });
}
