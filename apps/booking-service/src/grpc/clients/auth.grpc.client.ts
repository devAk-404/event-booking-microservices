import path from 'path';
import * as grpc from '@grpc/grpc-js';
import * as protoLoader from '@grpc/proto-loader';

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

export const authClient = new proto.auth.AuthService(
  process.env.AUTH_SERVICE_GRPC_URL,
  grpc.credentials.createInsecure()
);
