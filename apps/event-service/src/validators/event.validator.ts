import { z } from 'zod';
import { EventStatus } from '../generated/prisma';

export const createEventSchema = z
  .object({
    title: z.string().min(3).max(255),

    description: z.string().optional(),

    venue: z.string().min(2).max(255),

    startDate: z.string().datetime(),

    endDate: z.string().datetime(),

    totalSeats: z.number().int().positive(),
  })
  .refine((data) => new Date(data.startDate) < new Date(data.endDate), {
    message: 'End date must be after start date',
    path: ['endDate'],
  });

export const updateEventSchema = z
  .object({
    title: z.string().min(3).max(255).optional(),

    description: z.string().optional(),

    venue: z.string().min(2).max(255).optional(),

    startDate: z.string().datetime().optional(),

    endDate: z.string().datetime().optional(),
  })
  .strict()
  .refine(
    (data) => {
      if (!data.startDate || !data.endDate) {
        return true;
      }

      return new Date(data.startDate) < new Date(data.endDate);
    },
    {
      message: 'End date must be after start date',
      path: ['endDate'],
    }
  );

export const updateEventStatusSchema = z.object({
  status: z.nativeEnum(EventStatus),
});
