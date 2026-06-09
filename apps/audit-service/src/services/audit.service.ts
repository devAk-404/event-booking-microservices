import { AuditLog } from '../models/audit-log.model';

import { logger } from '../utils/logger';

export class AuditService {
  async storeEvent(event: Record<string, any>) {
    try {
      await AuditLog.create({
        eventId: event.eventId,
        eventType: event.eventType,
        aggregateType: event.aggregateType,
        aggregateId: event.aggregateId,
        payload: event.payload,
        correlationId: event.correlationId,
      });

      logger.info(
        {
          eventId: event.eventId,

          eventType: event.eventType,

          aggregateType: event.aggregateType,

          aggregateId: event.aggregateId,

          correlationId: event.correlationId,
        },
        'Audit log stored'
      );
    } catch (error: any) {
      if (error.code === 11000) {
        logger.warn(
          {
            eventId: event.eventId,
          },
          'Duplicate event ignored'
        );

        return;
      }

      throw error;
    }
  }
}
