import { QueryClient } from '@tanstack/react-query';
import { io, Socket } from 'socket.io-client';
import { toast } from 'sonner';
import { authStore } from '../store/auth.store';

let socket: Socket | null = null;

function buildNotificationMessage(notification: any) {
  switch (notification?.eventType) {
    case 'EVENT_PUBLISHED':
      return `${notification?.payload?.title ?? 'Event'} event is now available`;

    case 'EVENT_UPDATED':
      return `${notification?.payload?.title ?? 'Event'} event is updated`;

    case 'EVENT_DELETED':
      return `${notification?.payload?.title ?? 'Event'} event is deleted`;

    case 'BOOKING_CREATED':
      return 'Seat reserved successfully';

    case 'BOOKING_CONFIRMED':
      return 'Booking confirmed';

    case 'BOOKING_CANCELLED':
      return 'Booking cancelled';

    default:
      return 'New notification received';
  }
}

export function connectSocket(
  queryClient: QueryClient,
  incrementUnread: () => void
) {
  if (socket?.connected) {
    return socket;
  }

  socket = io(
    import.meta.env.VITE_SOCKET_URL ??
      import.meta.env.VITE_API_BASE_URL ??
      'http://localhost:3000',
    {
      auth: {
        token: authStore.getToken(),
      },
      transports: ['websocket'],
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: 10,
    }
  );

  socket.onAny((event, data) => {
    console.log('Socket Event:', event, data);
  });

  socket.on('connect', () => {
    console.log('Socket connected');
  });

  socket.on('disconnect', (reason) => {
    console.log('Socket disconnected', reason);
  });

  socket.on('reconnect', () => {
    console.log('Socket reconnected');
  });

  /**
   * Notification created
   */
  socket.on('notification.created', (notification) => {
    incrementUnread();

    queryClient.invalidateQueries({
      queryKey: ['notifications'],
    });

    toast.info(buildNotificationMessage(notification));
  });

  return socket;
}

export function disconnectSocket() {
  socket?.removeAllListeners();
  socket?.disconnect();
  socket = null;
}

export function getSocket() {
  return socket;
}
