import { Request, Response } from 'express';

import { EventService } from '../services/event.service';
import { EventStatus } from '../generated/prisma';

export class EventController {
  private eventService = new EventService();

  createEvent = async (req: Request, res: Response) => {
    const correlationId = req.correlationId;

    console.log('CONTROLLER CORRELATION ID:', correlationId);

    const event = await this.eventService.createEvent({
      organizationId: req.user!.organizationId!,

      title: req.body.title,

      description: req.body.description,

      venue: req.body.venue,

      startDate: new Date(req.body.startDate),

      endDate: new Date(req.body.endDate),

      totalSeats: req.body.totalSeats,

      createdBy: req.user!.userId,

      correlationId,
    });

    res.status(201).json({
      success: true,
      data: event,
    });
  };

  getEvents = async (req: Request, res: Response) => {
    const events = await this.eventService.getEvents({
      organizationId: req.user!.organizationId!,

      role: req.user!.role,

      page: Number(req.query.page) || 1,

      limit: Number(req.query.limit) || 10,

      search: req.query.search as string,

      status: req.query.status as EventStatus,
    });

    res.status(200).json({
      success: true,
      data: events,
    });
  };

  getEventById = async (req: Request, res: Response) => {
    const event = await this.eventService.getEventById(
      req.params.id as string,
      req.user!.organizationId!,
      req.user!.role,
      req.user!.userId
    );

    res.status(200).json({
      success: true,
      data: event,
    });
  };

  updateEvent = async (req: Request, res: Response) => {
    const correlationId = req.correlationId;

    const event = await this.eventService.updateEvent(
      req.params.id as string,

      req.user!.organizationId!,

      req.body,

      req.user!.userId,

      correlationId
    );

    res.status(200).json({
      success: true,
      data: event,
    });
  };

  deleteEvent = async (req: Request, res: Response) => {
    const correlationId = req.correlationId;

    await this.eventService.deleteEvent(
      req.params.id as string,

      req.user!.organizationId!,

      req.user!.userId,

      correlationId
    );

    res.status(200).json({
      success: true,

      message: 'Event deleted successfully',
    });
  };

  updateEventStatus = async (req: Request, res: Response) => {
    const correlationId = req.correlationId;

    const event = await this.eventService.updateEventStatus(
      req.params.id as string,

      req.user!.organizationId!,

      req.body.status,

      req.user!.userId,

      correlationId
    );

    res.status(200).json({
      success: true,
      data: event,
    });
  };

  getAllEventsForSuperAdmin = async (req: Request, res: Response) => {
    const events = await this.eventService.getAllEventsForSuperAdmin({
      page: Number(req.query.page) || 1,

      limit: Number(req.query.limit) || 10,

      search: req.query.search as string,

      status: req.query.status as EventStatus,
    });

    res.status(200).json({
      success: true,
      data: events,
    });
  };

  getStats = async (req: Request, res: Response) => {
    const stats = await this.eventService.getStats();

    res.json({
      success: true,
      data: stats,
    });
  };

  getOrganizationStats = async (req: Request, res: Response) => {
    const stats = await this.eventService.getOrganizationStats(
      req.user!.organizationId!
    );

    res.status(200).json({
      success: true,
      data: stats,
    });
  };
}
