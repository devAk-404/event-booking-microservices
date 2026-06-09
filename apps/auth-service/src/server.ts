import app from './app';

import { env } from './config/env';

import { startGrpcServer } from './grpc/grpc.server';

import { authGrpcController } from './grpc/auth.grpc.controller';

app.listen(env.PORT, () => {
  console.log(`Auth Service running on port ${env.PORT}`);

  startGrpcServer(authGrpcController);
});
