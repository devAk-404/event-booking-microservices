import http from 'http';

import { createApp } from './app';

import { initializeSocket } from './socket/socket.server';

import { connectDatabase, disconnectDatabase } from './database/mongoose';

import { startBookingConsumer } from './consumers/booking.consumer';

const port = process.env.PORT || 4002;

async function bootstrap() {
  try {
    // await connectDatabase();

    await startBookingConsumer();

    const app = await createApp();

    const server = http.createServer(app);
    initializeSocket(server);

    server.listen(port, () => {
      console.log(`Notification service listening on port ${port}`);
    });

    process.on(
      'SIGTERM',

      async () => {
        await disconnectDatabase();

        process.exit(0);
      }
    );

    process.on(
      'SIGINT',

      async () => {
        await disconnectDatabase();

        process.exit(0);
      }
    );
  } catch (error) {
    console.error('Failed to start notification service', error);

    process.exit(1);
  }
}

bootstrap();
