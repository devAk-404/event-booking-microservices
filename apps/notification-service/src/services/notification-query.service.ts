import { NotificationRepository } from '../repositories/notification.repository';

export class NotificationQueryService {
  private repository = new NotificationRepository();

  async getAllLogs(filters: {
    limit?: number;
    eventType?: string;
    aggregateType?: string;
    aggregateId?: string;
    status?: string;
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
