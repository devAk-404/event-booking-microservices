import { NotificationLog } from '../models/notification-log.model';

import logger from '../utils/logger';

import { io } from '../socket/socket.server';

export class NotificationService {
  async processNotification(eventType: string, event: Record<string, any>) {
    logger.info(
      {
        eventId: event.eventId,

        eventType,
      },
      'Saving notification log'
    );

    try {
      const notification = await NotificationLog.create({
        eventId: event.eventId,

        correlationId: event.correlationId,

        eventType: event.eventType,

        aggregateType: event.aggregateType,

        aggregateId: event.aggregateId,

        payload: event.payload,

        status: 'SENT',
      });

      const room = `org:${event.payload.organizationId}`;

      const organizationId = event.payload.organizationId;

      /**
       * Notification bell update
       */

      const notificationPayload = {
        id: notification._id,
        eventType: event.eventType,
        payload: event.payload,
        createdAt: notification.createdAt,
      };

      if (
        event.eventType === 'BOOKING_CREATED' ||
        event.eventType === 'BOOKING_CONFIRMED' ||
        event.eventType === 'BOOKING_CANCELLED'
      ) {
        io.to(`role:ORG_ADMIN:${organizationId}`).emit(
          'notification.created',
          notificationPayload
        );
      } else {
        io.to(`org:${organizationId}`).emit(
          'notification.created',
          notificationPayload
        );
      }

      console.log(`Emitting ${event.eventType} to ${room}`);

      /**
       * Domain specific realtime events
       */
      switch (event.eventType) {
        case 'BOOKING_CREATED':
          io.to(`role:ORG_ADMIN:${organizationId}`).emit(
            'booking.created',
            event.payload
          );

          break;

        case 'BOOKING_CONFIRMED':
          io.to(`role:ORG_ADMIN:${organizationId}`).emit(
            'booking.confirmed',
            event.payload
          );

          break;

        case 'BOOKING_CANCELLED':
          io.to(`role:ORG_ADMIN:${organizationId}`).emit(
            'booking.cancelled',
            event.payload
          );

          break;
        case 'EVENT_PUBLISHED':
          io.to(`role:CUSTOMER:${organizationId}`).emit(
            'event.published',
            event.payload
          );

          break;

        case 'EVENT_UPDATED':
          io.to(`role:CUSTOMER:${organizationId}`).emit(
            'event.updated',
            event.payload
          );

          break;

        case 'EVENT_DELETED':
          io.to(`role:CUSTOMER:${organizationId}`).emit(
            'event.cancelled',
            event.payload
          );

          break;
      }

      logger.info(
        {
          eventId: event.eventId,

          eventType,
        },
        'Notification log saved'
      );
    } catch (error: any) {
      if (error && error.code === 11000) {
        logger.warn(
          {
            eventId: event.eventId,
          },
          'Duplicate notification ignored'
        );

        return;
      }

      throw error;
    }
  }
}
