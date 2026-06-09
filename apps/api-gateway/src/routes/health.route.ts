import { Router } from 'express';
import { redis } from '../infra/redis/redis';

const router = Router();

router.get('/health', async (req, res) => {
  const pong = await redis.ping();

  res.json({
    status: 'UP',
    redis: pong,
  });
});

export default router;
