import { AuditRepository } from '../repositories/audit.repository';

export class AuditQueryService {
  private repository = new AuditRepository();

  async getAllLogs(filters: {
    limit?: number;
    eventType?: string;
    aggregateType?: string;
    aggregateId?: string;
    correlationId?: string;
  }) {
    return this.repository.findAll(filters);
  }

  async getByEventId(eventId: string) {
    return this.repository.findByEventId(eventId);
  }

  async getAggregateHistory(aggregateType: string, aggregateId: string) {
    return this.repository.findByAggregate(aggregateType, aggregateId);
  }
}
