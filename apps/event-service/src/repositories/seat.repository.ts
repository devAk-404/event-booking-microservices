import { prisma } from '../database/prisma';

export class SeatRepository {
  async createMany(
    seats: {
      eventId: string;
      seatNumber: string;
    }[]
  ) {
    return prisma.seat.createMany({
      data: seats,
    });
  }
}
