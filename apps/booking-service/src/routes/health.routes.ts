import { Router, Request, Response } from 'express';

const router = Router();

/**
 * @swagger
 * /health:
 *   get:
 *     summary: Health check
 *     tags:
 *       - Health
 *     responses:
 *       200:
 *         description: Service is healthy
 */
router.get('/', (req: Request, res: Response) => {
  res.status(200).json({
    success: true,

    status: 'UP',

    service: 'booking-service',

    timestamp: new Date().toISOString(),
  });
});

export default router;
