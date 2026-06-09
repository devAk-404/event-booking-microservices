import { z } from 'zod';

export const createBookingSchema = z.object({
  eventId: z.string().uuid(),

  seatId: z.string().uuid(),
});

export const cancelBookingSchema = z.object({});
