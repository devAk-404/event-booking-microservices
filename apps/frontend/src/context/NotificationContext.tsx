import { createContext, useContext, useState, ReactNode } from 'react';

interface NotificationContextType {
  unreadCount: number;
  incrementUnread: () => void;
  resetUnread: () => void;
}

export const NotificationContext = createContext<NotificationContextType>(
  {} as NotificationContextType
);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [unreadCount, setUnreadCount] = useState(0);

  const incrementUnread = () => {
    setUnreadCount((prev) => prev + 1);
  };

  const resetUnread = () => {
    setUnreadCount(0);
  };

  return (
    <NotificationContext.Provider
      value={{
        unreadCount,
        incrementUnread,
        resetUnread,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  return useContext(NotificationContext);
}
