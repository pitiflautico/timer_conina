import AsyncStorage from '@react-native-async-storage/async-storage';
import { Timer, TimerHistory, AppSettings } from '../types';
import { DEFAULT_SETTINGS, STORAGE_KEYS } from '../constants';

class StorageService {
  async getTimers(): Promise<Timer[]> {
    try {
      const timersJson = await AsyncStorage.getItem(STORAGE_KEYS.TIMERS);
      return timersJson ? JSON.parse(timersJson) : [];
    } catch (error) {
      console.error('Error loading timers:', error);
      return [];
    }
  }

  async saveTimers(timers: Timer[]): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.TIMERS, JSON.stringify(timers));
    } catch (error) {
      console.error('Error saving timers:', error);
    }
  }

  async getHistory(): Promise<TimerHistory[]> {
    try {
      const historyJson = await AsyncStorage.getItem(STORAGE_KEYS.HISTORY);
      return historyJson ? JSON.parse(historyJson) : [];
    } catch (error) {
      console.error('Error loading history:', error);
      return [];
    }
  }

  async addHistoryItem(item: TimerHistory): Promise<void> {
    try {
      const history = await this.getHistory();
      const updatedHistory = [item, ...history].slice(0, 100); // Keep last 100 items
      await AsyncStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(updatedHistory));
    } catch (error) {
      console.error('Error adding history item:', error);
    }
  }

  async clearHistory(): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify([]));
    } catch (error) {
      console.error('Error clearing history:', error);
    }
  }

  async getSettings(): Promise<AppSettings> {
    try {
      const settingsJson = await AsyncStorage.getItem(STORAGE_KEYS.SETTINGS);
      return settingsJson ? JSON.parse(settingsJson) : DEFAULT_SETTINGS;
    } catch (error) {
      console.error('Error loading settings:', error);
      return DEFAULT_SETTINGS;
    }
  }

  async saveSettings(settings: AppSettings): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    } catch (error) {
      console.error('Error saving settings:', error);
    }
  }

  async getRewardedAdStatus(): Promise<boolean> {
    try {
      const status = await AsyncStorage.getItem(STORAGE_KEYS.REWARDED_AD_WATCHED);
      return status === 'true';
    } catch (error) {
      console.error('Error getting rewarded ad status:', error);
      return false;
    }
  }

  async setRewardedAdStatus(watched: boolean): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.REWARDED_AD_WATCHED, watched.toString());
    } catch (error) {
      console.error('Error setting rewarded ad status:', error);
    }
  }
}

export const storageService = new StorageService();
