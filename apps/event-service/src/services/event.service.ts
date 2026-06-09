import { EventStatus, SeatStatus } from '../generated/prisma';

import { EventRepository } from '../repositories/event.repository';
import { SeatRepository } from '../repositories/seat.repository';

import { publishEvent, EventType } from '@event-booking/shared';
import { AuthIntegration } from '../integrations/auth.integration';

import { ActivityLogger } from '../interfaces/activity-logger.interface';
import { NoopActivityLogger } from '../logging/noop-activity.logger';
import { AppError } from '../common/errors/app-error';
import logger from '../utils/logger';

import { BookingIntegration } from '../integrations/booking.integration';
import { prisma } from '../database/prisma';
import { CacheService } from './cache.service';

interface ActiveBooking {
  id: string;
  seatId: string;
  userId: string;
  status: string;
}

export class EventService {
  private eventRepository = new EventRepository();

  private seatRepository = new SeatRepository();

  private bookingIntegration = new BookingIntegration();

  private authIntegration = new AuthIntegration();

  private cacheService = new CacheService();

  /**
   * Later replace:
   * new NoopActivityLogger()
   *
   * with:
   * new RabbitMqActivityLogger()
   */
  private activityLogger: ActivityLogger = new NoopActivityLogger();

  private async publishEventLifecycleEvent(
    eventType: EventType,
    event: {
      id: string;
      organizationId: string;
      title: string;
      status: EventStatus;
    },
    correlationId?: string
  ) {
    try {
      await publishEvent({
        eventType,

        aggregateType: 'EVENT',

        aggregateId: event.id,

        correlationId,

        payload: {
          eventId: event.id,

          organizationId: event.organizationId,

          title: event.title,

          status: event.status,
        },
      });
    } catch (publishError) {
      logger.error(
        {
          publishError,
          eventId: event.id,

          eventType,
        },
        'RabbitMQ publish failed'
      );
    }
  }

  private async invalidateEventCache(organizationId: string, eventId: string) {
    await this.cacheService.del(`event:${organizationId}:${eventId}`);

    const keys = await this.cacheService.keys(
      `events:list:*:${organizationId}:*`
    );

    if (keys.length) {
      await this.cacheService.delMany(keys);
    }
  }

  async getAllEventsForSuperAdmin(params: {
    page?: number;
    limit?: number;
    search?: string;
    status?: EventStatus;
  }) {
    const result = await this.eventRepository.findAllForSuperAdmin({
      page: params.page ?? 1,
      limit: params.limit ?? 10,
      search: params.search,
      status: params.status,
    });

    const organizationIds = [
      ...new Set(result.events.map((event) => event.organizationId)),
    ];

    const organizations =
      await this.authIntegration.getOrganizationsByIds(organizationIds);

    const organizationMap = new Map(
      organizations.map((organization: any) => [organization.id, organization])
    );

    return {
      ...result,

      events: result.events.map((event) => ({
        ...event,

        organizationName:
          organizationMap.get(event.organizationId)?.name ?? 'Unknown',

        organizationActive:
          organizationMap.get(event.organizationId)?.isActive ?? false,
      })),
    };
  }

  async createEvent(data: {
    organizationId: string;
    title: string;
    description?: string;
    venue: string;
    startDate: Date;
    endDate: Date;
    totalSeats: number;
    createdBy: string;
    correlationId?: string;
  }) {
    if (data.startDate >= data.endDate) {
      throw new AppError(400, 'End date must be greater than start date');
    }

    if (data.totalSeats <= 0) {
      throw new AppError(400, 'Total seats must be greater than zero');
    }

    const event = await this.eventRepository.create({
      organizationId: data.organizationId,

      title: data.title,

      description: data.description,

      venue: data.venue,

      startDate: data.startDate,

      endDate: data.endDate,

      totalSeats: data.totalSeats,

      availableSeats: data.totalSeats,

      status: EventStatus.DRAFT,
    });

    const seats = Array.from(
      {
        length: data.totalSeats,
      },
      (_, index) => ({
        eventId: event.id,
        seatNumber: `S-${index + 1}`,
      })
    );

    await this.seatRepository.createMany(seats);

    await this.invalidateEventCache(data.organizationId, event.id);

    await this.activityLogger.log({
      eventId: event.id,

      action: 'EVENT_CREATED',

      performedBy: data.createdBy,

      metadata: {
        organizationId: data.organizationId,

        title: data.title,

        venue: data.venue,

        totalSeats: data.totalSeats,
      },
    });

    await this.publishEventLifecycleEvent(
      EventType.EVENT_CREATED,
      event,
      data.correlationId
    );

    return event;
  }

  async getEvents(params: {
    organizationId: string;
    page?: number;
    limit?: number;
    search?: string;
    status?: EventStatus;
    role: string;
  }) {
    const cacheKey = `events:list:${params.role}:${params.organizationId}:${params.page ?? 1}:${params.limit ?? 10}:${params.search ?? ''}:${params.status ?? 'ALL'}`;

    const cached = await this.cacheService.get(cacheKey);

    if (cached) {
      return cached;
    }

    const result = await this.eventRepository.findAll({
      organizationId: params.organizationId,
      page: params.page ?? 1,
      limit: params.limit ?? 10,
      search: params.search,
      status: params.status,
      role: params.role,
    });

    await this.cacheService.set(cacheKey, result, 60);

    return result;
  }

  async getEventById(
    id: string,
    organizationId: string,
    role?: string,
    currentUserId?: string
  ) {
    const cacheKey = `event:${organizationId}:${id}`;

    let event = await this.cacheService.get<any>(cacheKey);

    if (!event) {
      event = await this.eventRepository.findById(id, organizationId, role);

      if (!event) {
        throw new AppError(404, 'Event not found');
      }

      await this.cacheService.set(cacheKey, event, 60);
    }

    const bookings: ActiveBooking[] =
      await this.bookingIntegration.getActiveBookingsForEvent(event.id);

    const bookingMap = new Map<string, ActiveBooking>(
      bookings.map((booking) => [booking.seatId, booking])
    );

    return {
      ...event,

      seats: event.seats.map((seat: any) => {
        const booking = bookingMap.get(seat.id);

        return {
          ...seat,

          bookedByCurrentUser: booking?.userId === currentUserId,

          bookingId: booking?.id ?? null,

          bookingStatus: booking?.status ?? null,
        };
      }),
    };
  }

  async updateEvent(
    id: string,
    organizationId: string,
    data: any,
    updatedBy: string,
    correlationId?: string
  ) {
    const updateData: any = {};

    if (data.title !== undefined) {
      updateData.title = data.title;
    }

    if (data.description !== undefined) {
      updateData.description = data.description;
    }

    if (data.venue !== undefined) {
      updateData.venue = data.venue;
    }

    if (data.startDate !== undefined) {
      updateData.startDate = new Date(data.startDate);
    }

    if (data.endDate !== undefined) {
      updateData.endDate = new Date(data.endDate);
    }

    if (
      updateData.startDate &&
      updateData.endDate &&
      updateData.startDate >= updateData.endDate
    ) {
      throw new AppError(400, 'End date must be greater than start date');
    }

    const event = await this.eventRepository.update(
      id,
      organizationId,
      updateData
    );

    if (!event) {
      throw new AppError(404, 'Event not found');
    }

    await this.invalidateEventCache(organizationId, id);

    await this.activityLogger.log({
      eventId: event.id,
      action: 'EVENT_UPDATED',
      performedBy: updatedBy,
      metadata: updateData,
    });

    await this.publishEventLifecycleEvent(
      EventType.EVENT_UPDATED,
      event,
      data.correlationId
    );

    return event;
  }

  async deleteEvent(
    id: string,
    organizationId: string,
    deletedBy: string,
    correlationId?: string
  ) {
    const event = await this.eventRepository.softDelete(id, organizationId);

    if (!event) {
      throw new AppError(404, 'Event not found');
    }

    await this.invalidateEventCache(organizationId, id);

    await this.activityLogger.log({
      eventId: event.id,
      action: 'EVENT_DELETED',
      performedBy: deletedBy,
    });

    await this.publishEventLifecycleEvent(
      EventType.EVENT_DELETED,
      event,
      correlationId
    );

    return event;
  }

  async updateEventStatus(
    id: string,
    organizationId: string,
    newStatus: EventStatus,
    updatedBy: string,
    correlationId?: string
  ) {
    const event = await this.eventRepository.findById(id, organizationId);

    if (!event) {
      throw new AppError(404, 'Event not found');
    }

    const allowedTransitions: Record<EventStatus, EventStatus[]> = {
      [EventStatus.DRAFT]: [EventStatus.PUBLISHED],

      [EventStatus.PUBLISHED]: [EventStatus.COMPLETED, EventStatus.CANCELLED],

      [EventStatus.COMPLETED]: [],

      [EventStatus.CANCELLED]: [],
    };

    const allowedStatuses = allowedTransitions[event.status];

    if (!allowedStatuses.includes(newStatus)) {
      throw new AppError(
        400,
        `Cannot transition event from ${event.status} to ${newStatus}`
      );
    }

    const updatedEvent = await this.eventRepository.updateStatus(
      id,
      organizationId,
      newStatus
    );

    if (!updatedEvent) {
      throw new AppError(404, 'Event not found');
    }

    await this.invalidateEventCache(organizationId, id);

    await this.activityLogger.log({
      eventId: id,

      action: `EVENT_${newStatus}`,

      performedBy: updatedBy,

      metadata: {
        previousStatus: event.status,

        newStatus,
      },
    });

    const eventType =
      newStatus === EventStatus.PUBLISHED
        ? EventType.EVENT_PUBLISHED
        : EventType.EVENT_UPDATED;

    await this.publishEventLifecycleEvent(
      eventType,
      updatedEvent,
      correlationId
    );

    return updatedEvent;
  }

  async getSeat(seatId: string, eventId: string) {
    const seat = await this.eventRepository.findSeatById(seatId, eventId);

    if (!seat) {
      throw new AppError(404, 'Seat not found');
    }

    return seat;
  }

  async reserveSeat(seatId: string, eventId: string) {
    const seat = await this.eventRepository.findSeatById(seatId, eventId);

    if (!seat) {
      throw new AppError(404, 'Seat not found');
    }

    if (seat.status !== SeatStatus.AVAILABLE) {
      throw new AppError(400, `Seat is ${seat.status}`);
    }

    const reserved = await this.eventRepository.reserveSeat(seatId, eventId);

    if (!reserved) {
      throw new AppError(409, 'Seat reservation failed');
    }

    await this.invalidateEventCache(seat.event.organizationId, eventId);

    return this.eventRepository.findSeatById(seatId, eventId);
  }

  async releaseSeat(seatId: string, eventId: string) {
    const seat = await this.eventRepository.findSeatById(seatId, eventId);

    if (!seat) {
      throw new AppError(404, 'Seat not found');
    }

    if (seat.status !== SeatStatus.RESERVED) {
      throw new AppError(400, `Seat is ${seat.status}`);
    }

    const released = await this.eventRepository.releaseSeat(seatId, eventId);

    if (!released) {
      throw new AppError(409, 'Seat release failed');
    }

    await this.invalidateEventCache(seat.event.organizationId, eventId);

    return this.eventRepository.findSeatById(seatId, eventId);
  }

  async confirmSeat(seatId: string, eventId: string) {
    const seat = await this.eventRepository.findSeatById(seatId, eventId);

    if (!seat) {
      throw new AppError(404, 'Seat not found');
    }

    if (seat.status !== SeatStatus.RESERVED) {
      throw new AppError(400, `Seat is ${seat.status}`);
    }

    const confirmed = await this.eventRepository.confirmSeat(seatId, eventId);

    if (!confirmed) {
      throw new AppError(409, 'Seat confirmation failed');
    }

    await this.invalidateEventCache(seat.event.organizationId, eventId);

    return this.eventRepository.findSeatById(seatId, eventId);
  }

  async getSeatsByIds(seatIds: string[]) {
    return prisma.seat.findMany({
      where: {
        id: {
          in: seatIds,
        },
      },
      select: {
        id: true,
        seatNumber: true,
      },
    });
  }

  async getStats() {
    const stats = await this.eventRepository.getStats();

    return {
      ...stats,

      occupancyRate:
        stats.totalSeats === 0
          ? 0
          : Number(
              (
                ((stats.totalSeats - stats.availableSeats) / stats.totalSeats) *
                100
              ).toFixed(2)
            ),
    };
  }

  async getOrganizationStats(organizationId: string) {
    return this.eventRepository.getOrganizationStats(organizationId);
  }
}
