import { publishEvent, EventType } from '@event-booking/shared';

(async () => {
  await publishEvent({
    eventType: EventType.BOOKING_CREATED,

    aggregateType: 'BOOKING',

    aggregateId: '123',

    payload: {
      bookingId: '123',

      userId: '456',
    },
  });

  process.exit(0);
})();
