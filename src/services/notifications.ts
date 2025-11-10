import * as Notifications from 'expo-notifications';
import { Timer } from '../types';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false, // We handle sound separately
    shouldSetBadge: false,
  }),
});

class NotificationService {
  async initialize(): Promise<void> {
    try {
      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('timers', {
          name: 'Timer Alerts',
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          sound: 'default',
          enableVibrate: true,
        });
      }

      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') {
        console.warn('Notification permissions not granted');
      }
    } catch (error) {
      console.error('Error initializing notifications:', error);
    }
  }

  async scheduleTimerNotification(timer: Timer): Promise<string | null> {
    try {
      const identifier = await Notifications.scheduleNotificationAsync({
        content: {
          title: '⏰ Timer Completado!',
          body: `${timer.name} ha terminado`,
          sound: false, // We handle sound separately
          priority: Notifications.AndroidNotificationPriority.MAX,
          vibrate: timer.vibrationEnabled ? [0, 250, 250, 250] : undefined,
          data: { timerId: timer.id },
        },
        trigger: {
          seconds: timer.remainingTime,
          channelId: 'timers',
        },
      });

      return identifier;
    } catch (error) {
      console.error('Error scheduling notification:', error);
      return null;
    }
  }

  async sendTimerCompleteNotification(timer: Timer): Promise<void> {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: '⏰ Timer Completado!',
          body: `${timer.name} ha terminado`,
          sound: false,
          priority: Notifications.AndroidNotificationPriority.MAX,
          vibrate: timer.vibrationEnabled ? [0, 250, 250, 250] : undefined,
          data: { timerId: timer.id },
        },
        trigger: null, // Send immediately
      });
    } catch (error) {
      console.error('Error sending notification:', error);
    }
  }

  async cancelNotification(identifier: string): Promise<void> {
    try {
      await Notifications.cancelScheduledNotificationAsync(identifier);
    } catch (error) {
      console.error('Error canceling notification:', error);
    }
  }

  async cancelAllNotifications(): Promise<void> {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
    } catch (error) {
      console.error('Error canceling all notifications:', error);
    }
  }
}

export const notificationService = new NotificationService();
