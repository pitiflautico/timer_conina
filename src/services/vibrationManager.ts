import * as Haptics from 'expo-haptics';
import { AppSettings } from '../types';

class VibrationService {
  private vibrationInterval: NodeJS.Timeout | null = null;

  async triggerSingle(intensity: AppSettings['vibrationIntensity'] = 'medium'): Promise<void> {
    try {
      switch (intensity) {
        case 'light':
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          break;
        case 'medium':
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          break;
        case 'heavy':
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
          break;
      }
    } catch (error) {
      console.error('Error triggering vibration:', error);
    }
  }

  async triggerPattern(intensity: AppSettings['vibrationIntensity'] = 'medium'): Promise<void> {
    try {
      // Stop any existing pattern
      this.stopPattern();

      // Vibrate in a pattern: vibrate, pause, vibrate, pause...
      const vibrate = async () => {
        await this.triggerSingle(intensity);
      };

      // Initial vibration
      await vibrate();

      // Set up repeating pattern
      this.vibrationInterval = setInterval(vibrate, 1000); // Every second

      // Stop after 10 seconds
      setTimeout(() => {
        this.stopPattern();
      }, 10000);
    } catch (error) {
      console.error('Error triggering vibration pattern:', error);
    }
  }

  stopPattern(): void {
    if (this.vibrationInterval) {
      clearInterval(this.vibrationInterval);
      this.vibrationInterval = null;
    }
  }

  async triggerSuccess(): Promise<void> {
    try {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      console.error('Error triggering success vibration:', error);
    }
  }

  async triggerWarning(): Promise<void> {
    try {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    } catch (error) {
      console.error('Error triggering warning vibration:', error);
    }
  }

  async triggerError(): Promise<void> {
    try {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } catch (error) {
      console.error('Error triggering error vibration:', error);
    }
  }
}

export const vibrationService = new VibrationService();
