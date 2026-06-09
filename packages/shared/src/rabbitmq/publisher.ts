import { randomUUID } from 'crypto';

import { getChannel } from './connection';
import { Exchanges } from './exchanges';
import { logger } from '../logger';
import { DomainEvent } from './event-types';

export async function publishEvent(params: {
  eventType: string;
  aggregateType: string;
  aggregateId: string;
  payload: Record<string, any>;
  correlationId?: string;
}) {
  const { eventType, aggregateType, aggregateId, payload, correlationId } =
    params;

  const channel = await getChannel();

  await channel.assertExchange(Exchanges.PLATFORM_EVENTS, 'topic', {
    durable: true,
  });

  const message: DomainEvent = {
    eventId: randomUUID(),

    correlationId,

    eventType,

    aggregateType,

    aggregateId,

    timestamp: new Date().toISOString(),

    payload,
  };

  logger.info(message, 'PUBLISHING EVENT');

  channel.publish(
    Exchanges.PLATFORM_EVENTS,
    eventType,
    Buffer.from(JSON.stringify(message)),
    {
      persistent: true,
    }
  );

  logger.info(
    {
      correlationId,
      eventType,
      aggregateType,
      aggregateId,
    },
    'Published event'
  );
}
