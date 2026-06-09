import { useQuery } from '@tanstack/react-query';
import { fetchAuditLogs } from '../services/audit.service';

export function useAuditLogs(filters?: {
  eventType?: string;
  aggregateType?: string;
  aggregateId?: string;
  correlationId?: string;
  limit?: number;
}) {
  return useQuery({
    queryKey: ['auditLogs', filters],
    queryFn: () => fetchAuditLogs(filters),
  });
}
