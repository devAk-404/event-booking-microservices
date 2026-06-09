import pino from 'pino';

const logger = pino({
  base: {
    service: 'notification-service',
  },

  level: process.env.LOG_LEVEL || 'info',

  transport:
    process.env.NODE_ENV !== 'production'
      ? {
          target: 'pino-pretty',
          options: {
            colorize: true,
          },
        }
      : undefined,
});

export default logger;
