import { useMemo } from 'react';
import { useBookings } from './useBookings';
import { useEvents } from './useEvents';

export function useDashboardMetrics() {
  const eventsQuery = useEvents();
  const bookingsQuery = useBookings();

  const metrics = useMemo(() => {
    const events = eventsQuery.data?.events ?? [];
    const bookings = bookingsQuery.data ?? [];
    return {
      totalEvents: events.length,
      publishedEvents: events.filter((event) => event.status === 'PUBLISHED')
        .length,
      totalBookings: bookings.length,
      availableSeats: events.reduce(
        (sum, event) => sum + event.availableSeats,
        0
      ),
      seatUtilization: events.length
        ? Math.round(
            (events.reduce(
              (sum, event) => sum + (event.totalSeats - event.availableSeats),
              0
            ) /
              events.reduce((sum, event) => sum + event.totalSeats, 0)) *
              100
          )
        : 0,
    };
  }, [bookingsQuery.data, eventsQuery.data]);

  return {
    metrics,
    isLoading: eventsQuery.isLoading || bookingsQuery.isLoading,
    isError: eventsQuery.isError || bookingsQuery.isError,
    errors: [eventsQuery.error, bookingsQuery.error].filter(Boolean),
  };
}
