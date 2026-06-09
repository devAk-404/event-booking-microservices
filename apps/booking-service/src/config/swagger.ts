import { Express } from 'express';

import swaggerJsdoc from 'swagger-jsdoc';

import swaggerUi from 'swagger-ui-express';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',

    info: {
      title: 'Booking Service API',

      version: '1.0.0',

      description: 'Multi-Tenant Event Booking Platform - Booking Service',
    },

    servers: [
      {
        url: `http://localhost:${process.env.PORT || 5000}`,

        description: 'Local Development',
      },
    ],

    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',

          scheme: 'bearer',

          bearerFormat: 'JWT',
        },
      },
    },

    security: [
      {
        bearerAuth: [],
      },
    ],
  },

  apis: ['./src/routes/*.ts'],
};

const swaggerSpec = swaggerJsdoc(options);

export const setupSwagger = (app: Express) => {
  app.use(
    '/api-docs',

    swaggerUi.serve,

    swaggerUi.setup(swaggerSpec, {
      explorer: true,
    })
  );
};
