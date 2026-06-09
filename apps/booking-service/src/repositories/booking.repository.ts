import { BookingStatus } from '../generated/prisma';
import { prisma } from '../database/prisma';

export class BookingRepository {
  async create(data: {
    organizationId: string;
    userId: string;
    eventId: string;
    seatId: string;
    eventTitle: string;
  }) {
    return prisma.booking.create({
      data: {
        ...data,
        status: BookingStatus.RESERVED,
      },
    });
  }

  async confirm(id: string, organizationId: string) {
    return prisma.booking.updateMany({
      where: {
        id,
        organizationId,
        status: BookingStatus.RESERVED,
      },

      data: {
        status: BookingStatus.CONFIRMED,
      },
    });
  }

  async findAll(params: {
    page: number;
    limit: number;
    status?: BookingStatus;
  }) {
    const { page, limit, status } = params;

    const skip = (page - 1) * limit;

    const where: any = {};

    if (status) {
      where.status = status;
    }

    const [bookings, total] = await Promise.all([
      prisma.booking.findMany({
        where,

        skip,

        take: limit,

        orderBy: {
          createdAt: 'desc',
        },
      }),

      prisma.booking.count({
        where,
      }),
    ]);

    return {
      bookings,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findById(
    id: string,
    organizationId: string,
    options?: {
      userId?: string;
      isAdmin?: boolean;
    }
  ) {
    const where: any = {
      id,
      organizationId,
    };

    /**
     * Customer can only access
     * his own booking.
     */
    if (!options?.isAdmin && options?.userId) {
      where.userId = options.userId;
    }

    return prisma.booking.findFirst({
      where,
    });
  }

  async findByUser(userId: string, organizationId: string) {
    return prisma.booking.findMany({
      where: {
        userId,
        organizationId,
      },

      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async updateStatus(
    id: string,
    organizationId: string,
    status: BookingStatus
  ) {
    return prisma.booking.update({
      where: {
        id,
      },

      data: {
        status,

        ...(status === BookingStatus.CANCELLED
          ? {
              cancelledAt: new Date(),
            }
          : {}),
      },
    });
  }

  async cancel(id: string, organizationId: string) {
    return prisma.booking.updateMany({
      where: {
        id,

        organizationId,

        status: {
          not: BookingStatus.CANCELLED,
        },
      },

      data: {
        status: BookingStatus.CANCELLED,

        cancelledAt: new Date(),
      },
    });
  }

  async findExistingBookingBySeat(eventId: string, seatId: string) {
    return prisma.booking.findFirst({
      where: {
        eventId,
        seatId,

        status: {
          not: BookingStatus.CANCELLED,
        },
      },
    });
  }

  async findActiveBookingsByEvent(eventId: string) {
    return prisma.booking.findMany({
      where: {
        eventId,

        status: {
          in: [BookingStatus.RESERVED, BookingStatus.CONFIRMED],
        },
      },

      select: {
        seatId: true,
        userId: true,
        status: true,
        id: true,
      },
    });
  }

  async getStats() {
    const [
      totalBookings,
      confirmedBookings,
      reservedBookings,
      cancelledBookings,
    ] = await Promise.all([
      prisma.booking.count(),

      prisma.booking.count({
        where: {
          status: BookingStatus.CONFIRMED,
        },
      }),

      prisma.booking.count({
        where: {
          status: BookingStatus.RESERVED,
        },
      }),

      prisma.booking.count({
        where: {
          status: BookingStatus.CANCELLED,
        },
      }),
    ]);

    return {
      totalBookings,
      confirmedBookings,
      reservedBookings,
      cancelledBookings,
    };
  }

  async getOrganizationStats(organizationId: string) {
    const [
      totalBookings,
      confirmedBookings,
      reservedBookings,
      cancelledBookings,
    ] = await Promise.all([
      prisma.booking.count({
        where: {
          organizationId,
        },
      }),

      prisma.booking.count({
        where: {
          organizationId,
          status: BookingStatus.CONFIRMED,
        },
      }),

      prisma.booking.count({
        where: {
          organizationId,
          status: BookingStatus.RESERVED,
        },
      }),

      prisma.booking.count({
        where: {
          organizationId,
          status: BookingStatus.CANCELLED,
        },
      }),
    ]);

    return {
      totalBookings,
      confirmedBookings,
      reservedBookings,
      cancelledBookings,
    };
  }
}
