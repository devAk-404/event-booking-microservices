import { apiClient, unwrap } from '../api/client';
import type { AuditLog } from '../types';

export async function fetchAuditLogs(params?: {
  limit?: number;
  eventType?: string;
  aggregateType?: string;
  aggregateId?: string;
  correlationId?: string;
}) {
  return unwrap<AuditLog[]>(await apiClient.get('/audit', { params }));
}
