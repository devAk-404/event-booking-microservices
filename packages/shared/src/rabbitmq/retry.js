"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RETRY_DELAY_MS = exports.MAX_RETRIES = void 0;
exports.getRetryQueueName = getRetryQueueName;
exports.getDlqName = getDlqName;
exports.MAX_RETRIES = 5;
exports.RETRY_DELAY_MS = 30000;
function getRetryQueueName(queue) {
    return `${queue}.retry`;
}
function getDlqName(queue) {
    return `${queue}.dlq`;
}
