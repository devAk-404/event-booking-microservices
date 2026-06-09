// apps/audit-service/src/consumers/audit.consumer.ts

import { consumeEvents, EventType } from '@event-booking/shared';

import { AuditService } from '../services/audit.service';

import { logger } from '../utils/logger';

const auditService = new AuditService();

export async function startAuditConsumer() {
  await consumeEvents({
    queue: 'audit.logs',

    routingKeys: [
      EventType.BOOKING_CREATED,

      EventType.BOOKING_CONFIRMED,

      EventType.BOOKING_CANCELLED,

      EventType.EVENT_CREATED,

      EventType.EVENT_UPDATED,

      EventType.EVENT_DELETED,

      EventType.EVENT_PUBLISHED,
    ],

    onMessage: async (event) => {
      logger.info(
        {
          eventId: event.eventId,

          correlationId: event.correlationId,

          eventType: event.eventType,
        },
        'Audit event received'
      );

      logger.info(event, 'FULL AUDIT EVENT');

      await auditService.storeEvent(event);

      logger.info(
        {
          eventId: event.eventId,

          eventType: event.eventType,
        },
        'Audit event stored'
      );
    },
  });
}
