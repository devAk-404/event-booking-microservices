import { EventService } from '../services/event.service';

const eventService = new EventService();

export const eventGrpcController = {
  GetEvent: async (call: any, callback: any) => {
    try {
      const event = await eventService.getEventById(
        call.request.eventId,
        call.request.organizationId
      );

      callback(null, event);
    } catch (error) {
      callback(error);
    }
  },

  GetSeat: async (call: any, callback: any) => {
    try {
      const seat = await eventService.getSeat(
        call.request.seatId,
        call.request.eventId
      );

      callback(null, seat);
    } catch (error) {
      callback(error);
    }
  },

  ReserveSeat: async (call: any, callback: any) => {
    try {
      const seat = await eventService.reserveSeat(
        call.request.seatId,
        call.request.eventId
      );

      callback(null, seat);
    } catch (error) {
      callback(error);
    }
  },

  ReleaseSeat: async (call: any, callback: any) => {
    try {
      const seat = await eventService.releaseSeat(
        call.request.seatId,
        call.request.eventId
      );

      callback(null, seat);
    } catch (error) {
      callback(error);
    }
  },

  ConfirmSeat: async (call: any, callback: any) => {
    try {
      const seat = await eventService.confirmSeat(
        call.request.seatId,
        call.request.eventId
      );

      callback(null, seat);
    } catch (error) {
      callback(error);
    }
  },

  GetSeatsByIds: async (call: any, callback: any) => {
    console.log('🔥 GetSeatsByIds invoked');
    try {
      const seats = await eventService.getSeatsByIds(call.request.seatIds);

      callback(null, { seats });
    } catch (error) {
      callback(error);
    }
  },
};
