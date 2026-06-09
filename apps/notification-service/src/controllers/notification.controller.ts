import { Request, Response } from 'express';
import { NotificationQueryService } from '../services/notification-query.service';

type EventParams = { eventId: string };

type AggregateParams = { aggregateType: string; aggregateId: string };

const notificationService = new NotificationQueryService();

export class NotificationController {
  async getAll(req: Request, res: Response) {
    const limit = Number(req.query.limit ?? 100);

    const logs = await notificationService.getAllLogs({
      limit,
      eventType: req.query.eventType as string,
      aggregateType: req.query.aggregateType as string,
      aggregateId: req.query.aggregateId as string,
      status: req.query.status as string,
      correlationId: req.query.correlationId as string,
    });

    res.status(200).json(logs);
  }

  async getByEventId(req: Request<EventParams>, res: Response) {
    const log = await notificationService.getByEventId(req.params.eventId);

    if (!log) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    return res.status(200).json(log);
  }

  async getAggregateHistory(req: Request<AggregateParams>, res: Response) {
    const logs = await notificationService.getAggregateHistory(
      req.params.aggregateType,
      req.params.aggregateId
    );

    return res.status(200).json(logs);
  }
}
