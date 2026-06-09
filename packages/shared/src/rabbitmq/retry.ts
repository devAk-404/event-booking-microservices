export const MAX_RETRIES = 5;
export const RETRY_DELAY_MS = 30000;

export function getRetryQueueName(queue: string) {
  return `${queue}.retry`;
}

export function getDlqName(queue: string) {
  return `${queue}.dlq`;
}
