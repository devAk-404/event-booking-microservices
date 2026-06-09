"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.consumeEvents = consumeEvents;
const connection_1 = require("./connection");
const exchanges_1 = require("./exchanges");
const logger_1 = require("../logger");
const retry_1 = require("./retry");
async function consumeEvents(options) {
    const channel = await (0, connection_1.getChannel)();
    const retryQueue = (0, retry_1.getRetryQueueName)(options.queue);
    const dlqQueue = (0, retry_1.getDlqName)(options.queue);
    await channel.assertExchange(exchanges_1.Exchanges.PLATFORM_EVENTS, 'topic', {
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
        messageTtl: retry_1.RETRY_DELAY_MS,
        deadLetterExchange: exchanges_1.Exchanges.PLATFORM_EVENTS,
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
        await channel.bindQueue(options.queue, exchanges_1.Exchanges.PLATFORM_EVENTS, routingKey);
    }
    await channel.consume(options.queue, async (message) => {
        if (!message) {
            return;
        }
        try {
            const payload = JSON.parse(message.content.toString());
            await options.onMessage(payload);
            channel.ack(message);
        }
        catch (error) {
            const retryCount = Number(message.properties.headers?.retryCount ?? 0);
            logger_1.logger.error({
                queue: options.queue,
                retryCount,
                error,
            }, 'Failed to process message');
            /**
             * Send to DLQ after
             * max retries.
             */
            if (retryCount >= retry_1.MAX_RETRIES) {
                channel.sendToQueue(dlqQueue, message.content, {
                    persistent: true,
                    headers: {
                        retryCount,
                        originalRoutingKey: message.fields.routingKey,
                        failedAt: new Date().toISOString(),
                    },
                });
                channel.ack(message);
                logger_1.logger.error({
                    queue: options.queue,
                    retryCount,
                }, 'Message moved to DLQ');
                return;
            }
            /**
             * Send to retry queue.
             */
            channel.sendToQueue(retryQueue, message.content, {
                persistent: true,
                headers: {
                    retryCount: retryCount + 1,
                },
            });
            channel.ack(message);
            logger_1.logger.warn({
                queue: options.queue,
                retryCount: retryCount + 1,
            }, 'Message moved to retry queue');
        }
    });
    logger_1.logger.info({
        queue: options.queue,
    }, 'Consumer started for queue');
}
