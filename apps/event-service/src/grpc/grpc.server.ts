import path from 'path';

import * as grpc from '@grpc/grpc-js';

import * as protoLoader from '@grpc/proto-loader';

import logger from '../utils/logger';

import { env } from '../config/env';

import { EVENT_PROTO_PATH } from '@event-booking/shared';

const PROTO_PATH = EVENT_PROTO_PATH;

const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});

const proto = grpc.loadPackageDefinition(packageDefinition) as any;

export function startGrpcServer(handlers: any) {
  const server = new grpc.Server();

  server.addService(proto.event.EventService.service, handlers);

  server.bindAsync(
    `0.0.0.0:${env.GRPC_PORT}`,

    grpc.ServerCredentials.createInsecure(),

    (error, port) => {
      if (error) {
        throw error;
      }

      server.start();

      logger.info(`✓ gRPC Server running on port ${port}`);
    }
  );

  return server;
}
