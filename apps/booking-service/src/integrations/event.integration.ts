import { eventClient } from '../grpc/clients/event.grpc.client';
import { grpcCallOptions } from '../grpc/utils/grpc.utils';
import { retryGrpc } from '../grpc/utils/grpc.retry';
import { eventServiceBreaker } from '../grpc/utils/grpc.eventbreaker';

export class EventIntegration {
  private execute<T>(operation: () => Promise<T>): Promise<T> {
    return eventServiceBreaker.fire(() => retryGrpc(operation)) as Promise<T>;
  }

  async getEvent(eventId: string, organizationId: string) {
    return this.execute(
      () =>
        new Promise<any>((resolve, reject) => {
          eventClient.GetEvent(
            {
              eventId,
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

  async getSeat(seatId: string, eventId: string) {
    return this.execute(
      () =>
        new Promise<any>((resolve, reject) => {
          eventClient.GetSeat(
            {
              seatId,
              eventId,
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

  async reserveSeat(seatId: string, eventId: string) {
    return this.execute(
      () =>
        new Promise<any>((resolve, reject) => {
          eventClient.ReserveSeat(
            {
              seatId,
              eventId,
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

  async releaseSeat(seatId: string, eventId: string) {
    return this.execute(
      () =>
        new Promise<any>((resolve, reject) => {
          eventClient.ReleaseSeat(
            {
              seatId,
              eventId,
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

  async confirmSeat(seatId: string, eventId: string) {
    return this.execute(
      () =>
        new Promise<any>((resolve, reject) => {
          eventClient.ConfirmSeat(
            {
              seatId,
              eventId,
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

  async getSeatsByIds(seatIds: string[]) {
    return this.execute(
      () =>
        new Promise<any>((resolve, reject) => {
          eventClient.GetSeatsByIds(
            {
              seatIds,
            },
            grpcCallOptions(),
            (error: any, response: { seats: any }) => {
              if (error) {
                return reject(error);
              }

              resolve(response.seats);
            }
          );
        })
    );
  }
}
