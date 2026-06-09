import path from 'path';

import * as grpc from '@grpc/grpc-js';

import * as protoLoader from '@grpc/proto-loader';

import { env } from '../config/env';

import { AUTH_PROTO_PATH } from '@event-booking/shared';

const PROTO_PATH = AUTH_PROTO_PATH;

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

  server.addService(proto.auth.AuthService.service, handlers);

  server.bindAsync(
    `0.0.0.0:${env.AUTH_SERVICE_GRPC_URL}`,

    grpc.ServerCredentials.createInsecure(),

    (error, port) => {
      if (error) {
        throw error;
      }

      console.log(`✓ Auth gRPC running on ${port}`);
    }
  );

  return server;
}
