import { AuditLog } from '../models/audit-log.model';

export class AuditRepository {
  async findByEventId(eventId: string) {
    return AuditLog.findOne({
      eventId,
    }).lean();
  }

  async findByAggregate(aggregateType: string, aggregateId: string) {
    return AuditLog.find({
      aggregateType,
      aggregateId,
    })
      .sort({
        createdAt: 1,
      })
      .lean();
  }

  async findAll(filters: {
    limit?: number;
    eventType?: string;
    aggregateType?: string;
    aggregateId?: string;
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

    if (filters.correlationId) {
      query.correlationId = filters.correlationId;
    }

    return AuditLog.find(query)
      .sort({
        createdAt: -1,
      })
      .limit(filters.limit ?? 100)
      .lean();
  }
}
