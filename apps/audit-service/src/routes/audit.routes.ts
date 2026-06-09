import { Router } from 'express';

import { AuditController } from '../controllers/audit.controller';

import { authenticate } from '../middlewares/authenticate.middleware';

import { authorize } from '../middlewares/authorize.middleware';

import { Role } from '../constants/roles';

const router = Router();

const controller = new AuditController();

/**
 * All audit APIs require:
 * - Authentication
 * - ORG_ADMIN or SUPER_ADMIN
 */
router.use(authenticate);

router.use(authorize([Role.ORG_ADMIN, Role.SUPER_ADMIN]));

/**
 * @swagger
 * /api/audit:
 *   get:
 *     summary: Get audit logs
 *     tags:
 *       - Audit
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
 *     responses:
 *       200:
 *         description: Audit logs
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */
router.get('/', controller.getAll);

/**
 * @swagger
 * /api/audit/event/{eventId}:
 *   get:
 *     summary: Get audit log by event ID
 *     tags:
 *       - Audit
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
 *         description: Audit log
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Not found
 */
router.get('/event/:eventId', controller.getByEventId);

/**
 * @swagger
 * /api/audit/aggregate/{aggregateType}/{aggregateId}:
 *   get:
 *     summary: Get aggregate history
 *     tags:
 *       - Audit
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
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */
router.get(
  '/aggregate/:aggregateType/:aggregateId',
  controller.getAggregateHistory
);

export default router;
