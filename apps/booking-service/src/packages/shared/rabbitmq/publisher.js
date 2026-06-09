"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.publishEvent = publishEvent;
const crypto_1 = require("crypto");
const connection_1 = require("./connection");
const exchanges_1 = require("./exchanges");
const logger_1 = require("../logger");
async function publishEvent(params) {
    const { eventType, aggregateType, aggregateId, payload, correlationId } = params;
    const channel = await (0, connection_1.getChannel)();
    await channel.assertExchange(exchanges_1.Exchanges.PLATFORM_EVENTS, 'topic', {
        durable: true,
    });
    const message = {
        eventId: (0, crypto_1.randomUUID)(),
        correlationId,
        eventType,
        aggregateType,
        aggregateId,
        timestamp: new Date().toISOString(),
        payload,
    };
    logger_1.logger.info(message, 'PUBLISHING EVENT');
    channel.publish(exchanges_1.Exchanges.PLATFORM_EVENTS, eventType, Buffer.from(JSON.stringify(message)), {
        persistent: true,
    });
    logger_1.logger.info({
        correlationId,
        eventType,
        aggregateType,
        aggregateId,
    }, 'Published event');
}
