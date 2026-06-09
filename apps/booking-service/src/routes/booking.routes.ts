import { Router } from 'express';

import { Role } from '../constants/roles';

import { BookingController } from '../controllers/booking.controller';

import { authenticate } from '../middlewares/authenticate.middleware';
import { authorize } from '../middlewares/authorize.middleware';
import { validate } from '../middlewares/validate.middleware';

import { createBookingSchema } from '../validators/booking.validator';

const router = Router();

const bookingController = new BookingController();

/**
 * @swagger
 * tags:
 *   name: Bookings
 *   description: Booking management APIs
 */

/**
 * @swagger
 * /api/bookings:
 *   post:
 *     summary: Create booking
 *     tags: [Bookings]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - eventId
 *               - seatId
 *             properties:
 *               eventId:
 *                 type: string
 *                 format: uuid
 *               seatId:
 *                 type: string
 *                 format: uuid
 *     responses:
 *       201:
 *         description: Booking created
 */
router.post(
  '/',
  authenticate,
  authorize([Role.CUSTOMER, Role.ORG_ADMIN]),
  validate(createBookingSchema),
  bookingController.createBooking
);

router.get(
  '/organization/stats',
  authenticate,
  authorize([Role.ORG_ADMIN]),
  bookingController.getOrganizationStats
);

router.get(
  '/stats',
  authenticate,
  authorize([Role.SUPER_ADMIN]),
  bookingController.getStats
);

/**
 * @swagger
 * /api/bookings/me:
 *   get:
 *     summary: Get current user's bookings
 *     tags: [Bookings]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of bookings
 */
router.get('/me', authenticate, bookingController.getMyBookings);

/**
 * @swagger
 * /api/bookings/{id}:
 *   get:
 *     summary: Get booking by id
 *     tags: [Bookings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Booking details
 *       404:
 *         description: Booking not found
 */
router.get('/:id', authenticate, bookingController.getBookingById);

/**
 * @swagger
 * /api/bookings/{id}/cancel:
 *   patch:
 *     summary: Cancel booking
 *     tags: [Bookings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Booking cancelled
 *       400:
 *         description: Booking already cancelled or booking cannot be cancelled
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Booking not found
 */
router.patch(
  '/:id/cancel',
  authenticate,
  authorize([Role.CUSTOMER, Role.ORG_ADMIN, Role.SUPER_ADMIN]),
  bookingController.cancelBooking
);

/**
 * @swagger
 * /api/bookings/{id}/confirm:
 *   patch:
 *     summary: Confirm booking
 *     description: Confirm a reserved booking and mark the associated seat as booked.
 *     tags: [Bookings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Booking ID
 *     responses:
 *       200:
 *         description: Booking confirmed successfully
 *       400:
 *         description: Booking is not in RESERVED state
 *       404:
 *         description: Booking not found
 *       401:
 *         description: Unauthorized
 */
router.patch(
  '/:id/confirm',
  authenticate,
  authorize([Role.CUSTOMER]),
  bookingController.confirmBooking
);

router.get(
  '/admin/all',
  authenticate,
  authorize([Role.SUPER_ADMIN]),
  bookingController.getAllBookings
);

//internal routes

router.get(
  '/internal/events/:eventId/bookings',
  bookingController.getActiveBookingsByEvent
);

export default router;
