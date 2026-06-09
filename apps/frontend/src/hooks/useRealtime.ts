import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';

import { useAuth } from '../context/AuthContext';

import { useNotifications } from '../context/NotificationContext';

import { connectSocket, disconnectSocket } from '../services/socket.service';

export function useRealtime() {
  const queryClient = useQueryClient();

  const { isAuthenticated } = useAuth();

  const { incrementUnread } = useNotifications();

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }

    connectSocket(queryClient, incrementUnread);

    return () => {
      disconnectSocket();
    };
  }, [isAuthenticated, queryClient, incrementUnread]);
}
