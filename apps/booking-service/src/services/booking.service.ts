import { BookingStatus } from '../generated/prisma';

import { BookingRepository } from '../repositories/booking.repository';

import { EventIntegration } from '../integrations/event.integration';

import { AuthIntegration } from '../integrations/auth.integration';

import { publishEvent, EventType } from '@event-booking/shared';

import { AppError } from '../common/errors/app-error';
import logger from '../utils/logger';

interface UserInfo {
  id: string;
  name: string;
  email: string;
  role: string;
}

export class BookingService {
  private bookingRepository = new BookingRepository();

  private eventIntegration = new EventIntegration();

  private authIntegration = new AuthIntegration();

  private isAdmin(role: string) {
    return ['ORG_ADMIN', 'SUPER_ADMIN'].includes(role);
  }

  private async publishBookingEvent(
    eventType: EventType,
    payload: Record<string, any>,
    correlationId?: string
  ) {
    try {
      await publishEvent({
        eventType,
        aggregateType: 'BOOKING',
        aggregateId: payload.bookingId,
        correlationId,
        payload,
      });
    } catch (error) {
      logger.error(
        {
          error,
          eventType,
          payload,
        },
        'RabbitMQ publish failed'
      );
    }
  }

  async createBooking(
    data: {
      organizationId: string;
      userId: string;
      eventId: string;
      seatId: string;
    },
    correlationId?: string
  ) {
    const existingBooking =
      await this.bookingRepository.findExistingBookingBySeat(
        data.eventId,
        data.seatId
      );

    if (existingBooking) {
      throw new AppError(409, 'Seat already booked');
    }

    const event = await this.eventIntegration.getEvent(
      data.eventId,
      data.organizationId
    );

    if (!event) {
      throw new AppError(404, 'Event not found');
    }

    if (event.status !== 'PUBLISHED') {
      throw new AppError(400, 'Event is not published');
    }

    const seat = await this.eventIntegration.getSeat(data.seatId, data.eventId);

    if (!seat) {
      throw new AppError(404, 'Seat not found');
    }

    if (seat.status !== 'AVAILABLE') {
      throw new AppError(400, `Seat is ${seat.status}`);
    }

    let seatReserved = false;

    try {
      await this.eventIntegration.reserveSeat(data.seatId, data.eventId);

      seatReserved = true;

      const booking = await this.bookingRepository.create({
        ...data,
        eventTitle: event.title,
      });

      /**
       * Publish booking created event.
       *
       * RabbitMQ failures should not
       * break booking creation.
       */
      await this.publishBookingEvent(
        EventType.BOOKING_CREATED,
        {
          bookingId: booking.id,

          organizationId: booking.organizationId,

          userId: booking.userId,

          eventId: booking.eventId,

          seatId: booking.seatId,

          status: booking.status,
        },
        correlationId
      );

      return booking;
    } catch (error) {
      if (seatReserved) {
        try {
          await this.eventIntegration.releaseSeat(data.seatId, data.eventId);
        } catch (releaseError) {
          console.error(
            'Failed to release seat after booking failure',
            releaseError
          );
        }
      }

      throw error;
    }
  }

  async getBookingById(
    id: string,
    organizationId: string,
    userId: string,
    role: string
  ) {
    const booking = await this.bookingRepository.findById(id, organizationId, {
      userId,
      isAdmin: this.isAdmin(role),
    });

    if (!booking) {
      throw new AppError(404, 'Booking not found');
    }

    return booking;
  }

  async getMyBookings(userId: string, organizationId: string) {
    const bookings = await this.bookingRepository.findByUser(
      userId,
      organizationId
    );

    const seatIds = bookings.map((booking) => booking.seatId);

    const seats = await this.eventIntegration.getSeatsByIds(seatIds);

    const seatMap = new Map(
      seats.map((seat: any) => [seat.id, seat.seatNumber])
    );

    return bookings.map((booking) => ({
      ...booking,

      seatNumber: seatMap.get(booking.seatId),
    }));
  }

  async cancelBooking(
    id: string,
    organizationId: string,
    userId: string,
    role: string,
    correlationId?: string
  ) {
    const booking = await this.bookingRepository.findById(id, organizationId, {
      userId,
      isAdmin: this.isAdmin(role),
    });

    if (!booking) {
      throw new AppError(404, 'Booking not found');
    }

    if (booking.status === BookingStatus.CANCELLED) {
      throw new AppError(400, 'Booking already cancelled');
    }

    if (booking.status === BookingStatus.CONFIRMED) {
      throw new AppError(400, 'Confirmed bookings cannot be cancelled');
    }

    if (booking.status === BookingStatus.RESERVED) {
      await this.eventIntegration.releaseSeat(booking.seatId, booking.eventId);
    }

    await this.bookingRepository.cancel(id, organizationId);

    const cancelledBooking = await this.bookingRepository.findById(
      id,
      organizationId,
      {
        userId,
        isAdmin: this.isAdmin(role),
      }
    );

    await this.publishBookingEvent(
      EventType.BOOKING_CANCELLED,
      {
        bookingId: cancelledBooking!.id,

        organizationId: cancelledBooking!.organizationId,

        userId: cancelledBooking!.userId,

        eventId: cancelledBooking!.eventId,

        seatId: cancelledBooking!.seatId,

        status: cancelledBooking!.status,
      },
      correlationId
    );
    return cancelledBooking;
  }

  async confirmBooking(
    id: string,
    organizationId: string,
    userId: string,
    role: string,
    correlationId?: string
  ) {
    const booking = await this.bookingRepository.findById(id, organizationId, {
      userId,
      isAdmin: this.isAdmin(role),
    });

    if (!booking) {
      throw new AppError(404, 'Booking not found');
    }

    if (booking.status !== BookingStatus.RESERVED) {
      throw new AppError(400, `Booking is ${booking.status}`);
    }

    await this.eventIntegration.confirmSeat(booking.seatId, booking.eventId);

    await this.bookingRepository.confirm(id, organizationId);

    const confirmedBooking = await this.bookingRepository.findById(
      id,
      organizationId,
      {
        userId,
        isAdmin: this.isAdmin(role),
      }
    );

    await this.publishBookingEvent(
      EventType.BOOKING_CONFIRMED,
      {
        bookingId: confirmedBooking!.id,

        organizationId: confirmedBooking!.organizationId,

        userId: confirmedBooking!.userId,

        eventId: confirmedBooking!.eventId,

        seatId: confirmedBooking!.seatId,

        status: confirmedBooking!.status,
      },
      correlationId
    );

    return confirmedBooking;
  }

  async getActiveBookingsByEvent(eventId: string) {
    return this.bookingRepository.findActiveBookingsByEvent(eventId);
  }

  async getAllBookings(params: {
    page?: number;
    limit?: number;
    status?: BookingStatus;
  }) {
    const result = await this.bookingRepository.findAll({
      page: params.page ?? 1,
      limit: params.limit ?? 10,
      status: params.status,
    });

    const organizationIds = [
      ...new Set(result.bookings.map((booking) => booking.organizationId)),
    ];

    const userIds = [
      ...new Set(result.bookings.map((booking) => booking.userId)),
    ];

    const [organizations, users] = await Promise.all([
      this.authIntegration.getOrganizationsByIds(organizationIds),

      (await this.authIntegration.getUsersByIds(userIds)) as UserInfo[],
    ]);

    const organizationMap = new Map(
      organizations.map((organization: any) => [
        organization.id,
        organization.name,
      ])
    );

    const userMap = new Map(users.map((user: any) => [user.id, user]));

    return {
      ...result,

      bookings: result.bookings.map((booking) => {
        const user = userMap.get(booking.userId);

        return {
          ...booking,

          organizationName:
            organizationMap.get(booking.organizationId) ?? 'Unknown',

          userName: user?.name ?? null,

          userEmail: user?.email ?? null,

          userRole: user?.role ?? null,
        };
      }),
    };
  }

  async getStats() {
    const stats = await this.bookingRepository.getStats();

    return {
      ...stats,

      successRate:
        stats.totalBookings === 0
          ? 0
          : Number(
              ((stats.confirmedBookings / stats.totalBookings) * 100).toFixed(2)
            ),
    };
  }

  async getOrganizationStats(organizationId: string) {
    return this.bookingRepository.getOrganizationStats(organizationId);
  }
}
