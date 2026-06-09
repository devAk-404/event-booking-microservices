import { NotificationLog } from '../models/notification-log.model';

export class NotificationRepository {
  async findByEventId(eventId: string) {
    return NotificationLog.findOne({ eventId }).lean();
  }

  async findByAggregate(aggregateType: string, aggregateId: string) {
    return NotificationLog.find({ aggregateType, aggregateId })
      .sort({ createdAt: 1 })
      .lean();
  }

  async findAll(filters: {
    limit?: number;
    eventType?: string;
    aggregateType?: string;
    aggregateId?: string;
    status?: string;
    correlationId?: string;
  }) {
    const query: Record<string, any> = {};

    if (filters.eventType) {
      query.eventType = filters.eventType;
    }

    if (filters.aggregateType) {
      query.aggregateType = filters.aggregateType;
    }

    if (filters.aggregateId) {
      query.aggregateId = filters.aggregateId;
    }

    if (filters.status) {
      query.status = filters.status;
    }

    if (filters.correlationId) {
      query.correlationId = filters.correlationId;
    }

    return NotificationLog.find(query)
      .sort({ createdAt: -1 })
      .limit(filters.limit ?? 100)
      .lean();
  }
}
