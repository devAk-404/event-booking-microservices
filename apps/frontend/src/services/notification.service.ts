import { apiClient, unwrap } from '../api/client';
import type { NotificationItem } from '../types';

export async function fetchNotifications(params?: {
  limit?: number;
  eventType?: string;
  aggregateType?: string;
  aggregateId?: string;
  status?: string;
}) {
  return unwrap<NotificationItem[]>(
    await apiClient.get('/notifications', {
      params: {
        ...params,
        status: params?.status === 'ALL' ? undefined : params?.status,
      },
    })
  );
}
