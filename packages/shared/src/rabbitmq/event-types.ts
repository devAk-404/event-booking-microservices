export enum EventType {
  BOOKING_CREATED = 'BOOKING_CREATED',

  BOOKING_CONFIRMED = 'BOOKING_CONFIRMED',

  BOOKING_CANCELLED = 'BOOKING_CANCELLED',

  EVENT_CREATED = 'EVENT_CREATED',

  EVENT_UPDATED = 'EVENT_UPDATED',

  EVENT_DELETED = 'EVENT_DELETED',

  EVENT_PUBLISHED = 'EVENT_PUBLISHED',
}

export interface DomainEvent {
  eventId: string;

  correlationId?: string;

  eventType: string;

  aggregateType: string;

  aggregateId: string;

  timestamp: string;

  payload: Record<string, any>;
}
