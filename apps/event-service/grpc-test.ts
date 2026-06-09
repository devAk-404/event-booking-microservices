import path from 'path';

import * as grpc from '@grpc/grpc-js';

import * as protoLoader from '@grpc/proto-loader';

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

const client = new proto.event.EventService(
  'localhost:6002',
  grpc.credentials.createInsecure()
);

client.ConfirmSeat(
  {
    seatId: '627823ad-6107-467b-bc89-68295b8e54f6',

    eventId: 'b9a7c017-432d-430e-be95-3c3abaec4aa5',
  },

  (error: any, response: any) => {
    console.log('ERROR:', error);
  }
);
