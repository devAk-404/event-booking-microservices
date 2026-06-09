export interface ActivityLogger {
  log(data: {
    eventId: string;
    action: string;
    performedBy: string;
    metadata?: Record<string, unknown>;
  }): Promise<void>;
}
