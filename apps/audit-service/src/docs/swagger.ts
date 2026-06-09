import swaggerJsdoc from 'swagger-jsdoc';

export const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: '3.0.0',

    info: {
      title: 'Audit Service API',
      version: '1.0.0',
      description: 'Audit log APIs for Event Booking Platform',
    },

    servers: [
      {
        url: 'http://localhost:4100',
      },
    ],
  },

  apis: ['./src/routes/*.ts'],
});
