import { consumeEvents, EventType } from '@event-booking/shared';

import { NotificationService } from '../services/notification.service';

import logger from '../utils/logger';

const notificationService = new NotificationService();

export async function startBookingConsumer() {
  await consumeEvents({
    queue: 'notification.booking',

    routingKeys: [
      EventType.BOOKING_CREATED,

      EventType.BOOKING_CONFIRMED,

      EventType.BOOKING_CANCELLED,

      EventType.EVENT_PUBLISHED,

      EventType.EVENT_UPDATED,

      EventType.EVENT_DELETED,
    ],

    onMessage: async (event) => {
      logger.info(
        {
          eventId: event.eventId,

          eventType: event.eventType,
        },
        'Notification event received'
      );

      await notificationService.processNotification(event.eventType, event);

      logger.info(
        {
          eventId: event.eventId,

          eventType: event.eventType,
        },
        'Notification processed successfully'
      );
    },
  });
}
