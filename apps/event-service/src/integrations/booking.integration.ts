import axios from 'axios';

export class BookingIntegration {
  async getActiveBookingsForEvent(eventId: string) {
    const response = await axios.get(
      `http://localhost:5000/api/bookings/internal/events/${eventId}/bookings`
    );

    return response.data.data;
  }
}
