// grpc/grpc.utils.ts

import * as grpc from '@grpc/grpc-js';

export function grpcCallOptions(): grpc.CallOptions {
  return {
    deadline: Date.now() + 3000,
  };
}
