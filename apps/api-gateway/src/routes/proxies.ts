import { createProxyMiddleware } from 'http-proxy-middleware';

import logger from '../utils/logger';

const commonOptions = {
  changeOrigin: true,
  xfwd: true,
};

function createServiceProxy(
  serviceName: string,
  target: string,
  prefix: string
) {
  return createProxyMiddleware({
    target,

    ...commonOptions,

    pathRewrite: (path) => `${prefix}${path}`,

    on: {
      proxyReq: (proxyReq, req: any) => {
        logger.info(
          {
            service: 'api-gateway',
            target: serviceName,
            method: req.method,
            path: req.originalUrl,
            correlationId: req.headers['x-correlation-id'],
          },
          'Proxy request'
        );
      },

      proxyRes: (proxyRes, req: any) => {
        logger.info(
          {
            service: 'api-gateway',
            target: serviceName,
            method: req.method,
            path: req.originalUrl,
            statusCode: proxyRes.statusCode,
            correlationId: req.headers['x-correlation-id'],
          },
          'Proxy response'
        );
      },

      error: (error, req: any, res: any) => {
        console.error('PROXY ERROR:', error);

        logger.error(
          {
            service: 'api-gateway',
            target: serviceName,
            method: req.method,
            path: req.originalUrl,
            correlationId: req.headers['x-correlation-id'],
            error: error.message,
            stack: error.stack,
          },
          'Proxy error'
        );

        if (!res.headersSent) {
          res.status(502).json({
            success: false,
            message: `${serviceName} unavailable`,
          });
        }
      },
    },
  });
}

export const authProxy = createServiceProxy(
  'auth-service',
  'http://auth-service:3001',
  '/api/auth'
);

export const organizationProxy = createServiceProxy(
  'auth-service',
  'http://auth-service:3001',
  '/api/organizations'
);

export const userProxy = createServiceProxy(
  'auth-service',
  'http://auth-service:3001',
  '/api/users'
);

export const eventProxy = createServiceProxy(
  'event-service',
  'http://event-service:4000',
  '/api/events'
);

export const bookingProxy = createServiceProxy(
  'booking-service',
  'http://booking-service:5000',
  '/api/bookings'
);

export const notificationProxy = createServiceProxy(
  'notification-service',
  'http://notification-service:4002',
  '/api/notifications'
);

export const auditProxy = createServiceProxy(
  'audit-service',
  'http://audit-service:4100',
  '/api/audit'
);
