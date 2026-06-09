import path from 'path';

import * as grpc from '@grpc/grpc-js';

import * as protoLoader from '@grpc/proto-loader';

import { env } from '../../config/env';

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

export const eventClient = new proto.event.EventService(
  env.EVENT_SERVICE_GRPC_URL,
  grpc.credentials.createInsecure()
);
