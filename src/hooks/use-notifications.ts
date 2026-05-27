import { useEffect } from 'react';

export const useNotificationPermission = () => {
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);
};

export const useMessageNotifications = (_chatId?: string) => {
  // Placeholder — implement real-time notification subscription here
};
