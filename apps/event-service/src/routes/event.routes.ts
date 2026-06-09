import { Router } from 'express';

import { Role } from '../constants/roles';

import { EventController } from '../controllers/event.controller';

import { authenticate } from '../middlewares/authenticate.middleware';
import { authorize } from '../middlewares/authorize.middleware';
import { validate } from '../middlewares/validate.middleware';

import {
  createEventSchema,
  updateEventSchema,
  updateEventStatusSchema,
} from '../validators/event.validator';

const router = Router();

const eventController = new EventController();

/**
 * @swagger
 * tags:
 *   name: Events
 *   description: Event Management APIs
 */

/**
 * @swagger
 * /api/events:
 *   get:
 *     summary: List events for current organization
 *     tags: [Events]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Events fetched successfully
 *       401:
 *         description: Unauthorized
 */
router.get('/', authenticate, eventController.getEvents);

router.get(
  '/stats',
  authenticate,
  authorize([Role.SUPER_ADMIN]),
  eventController.getStats
);

router.get(
  '/organization/stats',
  authenticate,
  authorize([Role.ORG_ADMIN]),
  eventController.getOrganizationStats
);

router.get(
  '/admin/events',
  authenticate,
  authorize([Role.SUPER_ADMIN]),
  eventController.getAllEventsForSuperAdmin
);

/**
 * @swagger
 * /api/events/{id}:
 *   get:
 *     summary: Get event by id
 *     tags: [Events]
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
 *         description: Event fetched successfully
 *       404:
 *         description: Event not found
 */
router.get('/:id', authenticate, eventController.getEventById);

/**
 * @swagger
 * /api/events:
 *   post:
 *     summary: Create a new event
 *     tags: [Events]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - venue
 *               - startDate
 *               - endDate
 *               - totalSeats
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               venue:
 *                 type: string
 *               startDate:
 *                 type: string
 *                 format: date-time
 *               endDate:
 *                 type: string
 *                 format: date-time
 *               totalSeats:
 *                 type: integer
 *     responses:
 *       201:
 *         description: Event created successfully
 *       400:
 *         description: Validation error
 */
router.post(
  '/',
  authenticate,
  authorize([Role.ORG_ADMIN, Role.SUPER_ADMIN]),
  validate(createEventSchema),
  eventController.createEvent
);

/**
 * @swagger
 * /api/events/{id}:
 *   patch:
 *     summary: Update event details
 *     tags: [Events]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               venue:
 *                 type: string
 *               startDate:
 *                 type: string
 *                 format: date-time
 *               endDate:
 *                 type: string
 *                 format: date-time
 *     responses:
 *       200:
 *         description: Event updated successfully
 *       404:
 *         description: Event not found
 */
router.patch(
  '/:id',
  authenticate,
  authorize([Role.ORG_ADMIN, Role.SUPER_ADMIN]),
  validate(updateEventSchema),
  eventController.updateEvent
);

/**
 * @swagger
 * /api/events/{id}:
 *   delete:
 *     summary: Soft delete an event
 *     tags: [Events]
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
 *         description: Event deleted successfully
 *       404:
 *         description: Event not found
 */
router.delete(
  '/:id',
  authenticate,
  authorize([Role.ORG_ADMIN, Role.SUPER_ADMIN]),
  eventController.deleteEvent
);

/**
 * @swagger
 * /api/events/{id}/status:
 *   patch:
 *     summary: Update event status
 *     tags: [Events]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum:
 *                   - DRAFT
 *                   - PUBLISHED
 *                   - COMPLETED
 *                   - CANCELLED
 *     responses:
 *       200:
 *         description: Event status updated successfully
 *       400:
 *         description: Invalid state transition
 *       404:
 *         description: Event not found
 */
router.patch(
  '/:id/status',
  authenticate,
  authorize([Role.ORG_ADMIN, Role.SUPER_ADMIN]),
  validate(updateEventStatusSchema),
  eventController.updateEventStatus
);

export default router;
