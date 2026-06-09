import * as amqp from 'amqplib';

import { getChannel } from './connection';
import { Exchanges } from './exchanges';

import { logger } from '../logger';

import {
  MAX_RETRIES,
  RETRY_DELAY_MS,
  getRetryQueueName,
  getDlqName,
} from './retry';

export interface ConsumeOptions {
  queue: string;
  routingKeys: string[];
  onMessage: (payload: any) => Promise<void>;
}

export async function consumeEvents(options: ConsumeOptions) {
  const channel: amqp.Channel = await getChannel();

  const retryQueue = getRetryQueueName(options.queue);

  const dlqQueue = getDlqName(options.queue);

  await channel.assertExchange(Exchanges.PLATFORM_EVENTS, 'topic', {
    durable: true,
  });

  /**
   * Main Queue
   */
  await channel.assertQueue(options.queue, {
    durable: true,
  });

  /**
   * Retry Queue
   *
   * Messages stay here for
   * RETRY_DELAY_MS then are
   * dead-lettered back into
   * the exchange.
   */
  await channel.assertQueue(retryQueue, {
    durable: true,

    messageTtl: RETRY_DELAY_MS,

    deadLetterExchange: Exchanges.PLATFORM_EVENTS,

    /**
     * Use first routing key.
     *
     * Current services each
     * consume related event
     * families so this is
     * acceptable for now.
     */
    deadLetterRoutingKey: options.routingKeys[0],
  });

  /**
   * Dead Letter Queue
   */
  await channel.assertQueue(dlqQueue, {
    durable: true,
  });

  for (const routingKey of options.routingKeys) {
    await channel.bindQueue(
      options.queue,
      Exchanges.PLATFORM_EVENTS,
      routingKey
    );
  }

  await channel.consume(
    options.queue,

    async (message) => {
      if (!message) {
        return;
      }

      try {
        const payload = JSON.parse(message.content.toString());

        await options.onMessage(payload);

        channel.ack(message);
      } catch (error) {
        const retryCount = Number(message.properties.headers?.retryCount ?? 0);

        logger.error(
          {
            queue: options.queue,

            retryCount,

            error,
          },
          'Failed to process message'
        );

        /**
         * Send to DLQ after
         * max retries.
         */
        if (retryCount >= MAX_RETRIES) {
          channel.sendToQueue(
            dlqQueue,

            message.content,

            {
              persistent: true,

              headers: {
                retryCount,

                originalRoutingKey: message.fields.routingKey,

                failedAt: new Date().toISOString(),
              },
            }
          );

          channel.ack(message);

          logger.error(
            {
              queue: options.queue,

              retryCount,
            },
            'Message moved to DLQ'
          );

          return;
        }

        /**
         * Send to retry queue.
         */
        channel.sendToQueue(
          retryQueue,

          message.content,

          {
            persistent: true,

            headers: {
              retryCount: retryCount + 1,
            },
          }
        );

        channel.ack(message);

        logger.warn(
          {
            queue: options.queue,

            retryCount: retryCount + 1,
          },
          'Message moved to retry queue'
        );
      }
    }
  );

  logger.info(
    {
      queue: options.queue,
    },
    'Consumer started for queue'
  );
}
