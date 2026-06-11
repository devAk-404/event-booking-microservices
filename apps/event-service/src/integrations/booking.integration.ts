import axios from 'axios';
import { env } from '../config/env';

export class BookingIntegration {
  async getActiveBookingsForEvent(eventId: string) {
    const response = await axios.get(
      `http://${env.EVENT_SERVICE_GRPC_URL}/api/bookings/internal/events/${eventId}/bookings`
    );

    return response.data.data;
  }
}
