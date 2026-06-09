import { EventStatus, SeatStatus } from '../generated/prisma';

import { prisma } from '../database/prisma';
import { Role } from '../constants/roles';
import { Prisma } from '../generated/prisma';

export class EventRepository {
  async create(data: any) {
    return prisma.event.create({
      data,
    });
  }

  async findAllForSuperAdmin(params: {
    page: number;
    limit: number;
    search?: string;
    status?: EventStatus;
  }) {
    const { page, limit, search, status } = params;

    const skip = (page - 1) * limit;

    const where: any = {
      isDeleted: false,
    };

    if (search) {
      where.title = {
        contains: search,
        mode: 'insensitive',
      };
    }

    if (status) {
      where.status = status;
    }

    const [events, total] = await Promise.all([
      prisma.event.findMany({
        where,

        skip,

        take: limit,

        orderBy: {
          createdAt: 'desc',
        },
      }),

      prisma.event.count({
        where,
      }),
    ]);

    return {
      events,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findAll(params: {
    organizationId: string;
    page: number;
    limit: number;
    search?: string;
    status?: EventStatus;
    role?: string;
  }) {
    const { organizationId, page, limit, search, status, role } = params;

    const skip = (page - 1) * limit;

    const where: any = {
      organizationId,
      isDeleted: false,
    };

    if (role === 'CUSTOMER') {
      where.status = {
        in: [
          EventStatus.PUBLISHED,
          EventStatus.COMPLETED,
          EventStatus.CANCELLED,
        ],
      };
    } else if (status) {
      where.status = status;
    }

    if (search) {
      where.title = {
        contains: search,
        mode: 'insensitive',
      };
    }

    if (status) {
      where.status = status;
    }

    const [events, total] = await Promise.all([
      prisma.event.findMany({
        where,

        skip,

        take: limit,

        orderBy: {
          createdAt: 'desc',
        },
      }),

      prisma.event.count({
        where,
      }),
    ]);

    return {
      events,
      total,
      page,
      limit,

      totalPages: Math.ceil(total / limit),
    };
  }

  async findById(id: string, organizationId: string, role?: string) {
    const where: any = {
      id,
      organizationId,
      isDeleted: false,
    };

    // Customers must never see draft events
    if (role === 'CUSTOMER') {
      where.status = {
        in: [
          EventStatus.PUBLISHED,
          EventStatus.COMPLETED,
          EventStatus.CANCELLED,
        ],
      };
    }

    return prisma.event.findFirst({
      where,

      include: {
        seats: {
          orderBy: {
            seatNumber: 'asc',
          },
        },
      },
    });
  }

  async update(id: string, organizationId: string, data: any) {
    const event = await prisma.event.findFirst({
      where: {
        id,
        organizationId,
        isDeleted: false,
      },
    });

    if (!event) {
      return null;
    }

    return prisma.event.update({
      where: {
        id,
      },

      data,
    });
  }

  async softDelete(id: string, organizationId: string) {
    const event = await prisma.event.findFirst({
      where: {
        id,
        organizationId,
        isDeleted: false,
      },
    });

    if (!event) {
      return null;
    }

    return prisma.event.update({
      where: {
        id,
      },

      data: {
        isDeleted: true,
      },
    });
  }

  async updateStatus(id: string, organizationId: string, status: EventStatus) {
    const event = await prisma.event.findFirst({
      where: {
        id,
        organizationId,
        isDeleted: false,
      },
    });

    if (!event) {
      return null;
    }

    return prisma.event.update({
      where: {
        id,
      },

      data: {
        status,
      },
    });
  }

  async findSeatById(seatId: string, eventId: string) {
    return prisma.seat.findFirst({
      where: {
        id: seatId,
        eventId,
      },
      include: {
        event: {
          select: {
            organizationId: true,
          },
        },
      },
    });
  }

  private async recalculateAvailableSeats(
    tx: Prisma.TransactionClient,
    eventId: string
  ) {
    const availableSeats = await tx.seat.count({
      where: {
        eventId,
        status: SeatStatus.AVAILABLE,
      },
    });

    await tx.event.update({
      where: {
        id: eventId,
      },
      data: {
        availableSeats,
      },
    });
  }

  async reserveSeat(seatId: string, eventId: string) {
    return prisma.$transaction(async (tx) => {
      const result = await tx.seat.updateMany({
        where: {
          id: seatId,
          eventId,
          status: SeatStatus.AVAILABLE,
        },
        data: {
          status: SeatStatus.RESERVED,
        },
      });

      if (result.count === 0) {
        return false;
      }

      await this.recalculateAvailableSeats(tx, eventId);

      return true;
    });
  }

  async releaseSeat(seatId: string, eventId: string) {
    return prisma.$transaction(async (tx) => {
      const result = await tx.seat.updateMany({
        where: {
          id: seatId,
          eventId,
          status: SeatStatus.RESERVED,
        },

        data: {
          status: SeatStatus.AVAILABLE,
        },
      });

      if (result.count === 0) {
        return false;
      }

      await this.recalculateAvailableSeats(tx, eventId);

      return true;
    });
  }

  async confirmSeat(seatId: string, eventId: string) {
    return prisma.$transaction(async (tx) => {
      const result = await tx.seat.updateMany({
        where: {
          id: seatId,
          eventId,
          status: SeatStatus.RESERVED,
        },

        data: {
          status: SeatStatus.BOOKED,
        },
      });

      if (result.count === 0) {
        return false;
      }

      await this.recalculateAvailableSeats(tx, eventId);

      return true;
    });
  }

  async getStats() {
    const [
      totalEvents,
      publishedEvents,
      draftEvents,
      cancelledEvents,
      seatAggregation,
    ] = await Promise.all([
      prisma.event.count(),

      prisma.event.count({
        where: {
          status: EventStatus.PUBLISHED,
        },
      }),

      prisma.event.count({
        where: {
          status: EventStatus.DRAFT,
        },
      }),

      prisma.event.count({
        where: {
          status: EventStatus.CANCELLED,
        },
      }),

      prisma.event.aggregate({
        _sum: {
          totalSeats: true,
          availableSeats: true,
        },
      }),
    ]);

    return {
      totalEvents,
      publishedEvents,
      draftEvents,
      cancelledEvents,

      totalSeats: seatAggregation._sum.totalSeats ?? 0,

      availableSeats: seatAggregation._sum.availableSeats ?? 0,
    };
  }

  async getOrganizationStats(organizationId: string) {
    const now = new Date();

    const [totalEvents, publishedEvents, draftEvents, upcomingEvents] =
      await Promise.all([
        prisma.event.count({
          where: {
            organizationId,
          },
        }),

        prisma.event.count({
          where: {
            organizationId,

            status: EventStatus.PUBLISHED,
          },
        }),

        prisma.event.count({
          where: {
            organizationId,

            status: EventStatus.DRAFT,
          },
        }),

        prisma.event.count({
          where: {
            organizationId,

            startDate: {
              gt: now,
            },
          },
        }),
      ]);

    return {
      totalEvents,
      publishedEvents,
      draftEvents,
      upcomingEvents,
    };
  }
}
