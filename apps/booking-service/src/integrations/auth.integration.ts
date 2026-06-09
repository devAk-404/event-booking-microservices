import { authClient } from '../grpc/clients/auth.grpc.client';
import { authServiceBreaker } from '../grpc/utils/grpc.authBreaker';
import { retryGrpc } from '../grpc/utils/grpc.retry';
import { grpcCallOptions } from '../grpc/utils/grpc.utils';

export class AuthIntegration {
  private execute<T>(operation: () => Promise<T>): Promise<T> {
    return authServiceBreaker.fire(() => retryGrpc(operation)) as Promise<T>;
  }

  async getOrganization(organizationId: string) {
    return this.execute(
      () =>
        new Promise<any>((resolve, reject) => {
          authClient.GetOrganization(
            {
              organizationId,
            },
            grpcCallOptions(),
            (error: any, response: any) => {
              if (error) {
                return reject(error);
              }

              resolve(response);
            }
          );
        })
    );
  }

  async getOrganizationsByIds(organizationIds: string[]) {
    return this.execute(
      () =>
        new Promise<any[]>((resolve, reject) => {
          authClient.GetOrganizationsByIds(
            {
              organizationIds,
            },
            grpcCallOptions(),
            (error: any, response: any) => {
              if (error) {
                return reject(error);
              }

              resolve(response.organizations);
            }
          );
        })
    );
  }

  async getUsersByIds(userIds: string[]) {
    return this.execute(
      () =>
        new Promise<any[]>((resolve, reject) => {
          authClient.GetUsersByIds(
            {
              userIds,
            },
            grpcCallOptions(),
            (error: any, response: any) => {
              if (error) {
                return reject(error);
              }

              resolve(response.users);
            }
          );
        })
    );
  }
}
