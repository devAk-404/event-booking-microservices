import { Router } from 'express';
import { NotificationController } from '../controllers/notification.controller';
import { authenticate } from '../middlewares/authenticate.middleware';
import { authorize } from '../middlewares/authorize.middleware';
import { Role } from '../constants/roles';

const router = Router();
const controller = new NotificationController();

// All notification APIs require authentication and admin roles
router.use(authenticate);
router.use(authorize([Role.ORG_ADMIN, Role.SUPER_ADMIN]));

/**
 * @swagger
 * /api/notifications:
 *   get:
 *     summary: Get notification logs
 *     tags:
 *       - Notifications
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *       - in: query
 *         name: eventType
 *         schema:
 *           type: string
 *       - in: query
 *         name: aggregateType
 *         schema:
 *           type: string
 *       - in: query
 *         name: aggregateId
 *         schema:
 *           type: string
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *       - in: query
 *         name: correlationId
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Notification logs
 */
router.get('/', controller.getAll);

/**
 * @swagger
 * /api/notifications/event/{eventId}:
 *   get:
 *     summary: Get notification by event ID
 *     tags:
 *       - Notifications
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: eventId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Notification log
 *       404:
 *         description: Not found
 */
router.get('/event/:eventId', controller.getByEventId);

/**
 * @swagger
 * /api/notifications/aggregate/{aggregateType}/{aggregateId}:
 *   get:
 *     summary: Get aggregate notification history
 *     tags:
 *       - Notifications
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: aggregateType
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: aggregateId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Aggregate history
 */
router.get(
  '/aggregate/:aggregateType/:aggregateId',
  controller.getAggregateHistory
);

export default router;
