import { Request, Response } from 'express';

import { AuditQueryService } from '../services/audit-query.service';

type EventParams = {
  eventId: string;
};

type AggregateParams = {
  aggregateType: string;
  aggregateId: string;
};

const auditService = new AuditQueryService();

export class AuditController {
  async getAll(req: Request, res: Response) {
    const limit = Number(req.query.limit ?? 100);

    const logs = await auditService.getAllLogs({
      limit,

      eventType: req.query.eventType as string,

      aggregateType: req.query.aggregateType as string,

      aggregateId: req.query.aggregateId as string,

      correlationId: req.query.correlationId as string,
    });

    res.status(200).json(logs);
  }

  async getByEventId(req: Request<EventParams>, res: Response) {
    const log = await auditService.getByEventId(req.params.eventId);

    if (!log) {
      return res.status(404).json({
        message: 'Audit log not found',
      });
    }

    return res.status(200).json(log);
  }

  async getAggregateHistory(req: Request<AggregateParams>, res: Response) {
    const logs = await auditService.getAggregateHistory(
      req.params.aggregateType,
      req.params.aggregateId
    );

    return res.status(200).json(logs);
  }
}
