import swaggerJsdoc from 'swagger-jsdoc';

export const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Notification Service API',
      version: '1.0.0',
      description: 'Notification query APIs for Event Booking Platform',
    },
    servers: [
      {
        url: 'http://localhost:4002',
      },
    ],
  },
  apis: ['./src/routes/*.ts'],
});
