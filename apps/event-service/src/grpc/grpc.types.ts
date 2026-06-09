import * as grpc from '@grpc/grpc-js';

export type GrpcCallback<T> = grpc.sendUnaryData<T>;
