import { Sound, AppSettings } from '../types';

export const TIMER_COLORS = [
  '#FF6B6B', // Red
  '#4ECDC4', // Teal
  '#FFE66D', // Yellow
  '#A8E6CF', // Mint
  '#FF8B94', // Pink
  '#95E1D3', // Light Teal
  '#FFD93D', // Gold
  '#6BCF7F', // Green
  '#A084CA', // Purple
  '#FFA07A', // Light Salmon
];

export const AVAILABLE_SOUNDS: Sound[] = [
  {
    id: 'alarm_default',
    name: 'Alarma Clásica',
    filename: 'alarm_default.mp3',
    isPremium: false,
  },
  {
    id: 'bell_soft',
    name: 'Campana Suave',
    filename: 'bell_soft.mp3',
    isPremium: false,
  },
  {
    id: 'oven_timer',
    name: 'Timer de Horno',
    filename: 'oven_timer.mp3',
    isPremium: false,
  },
  {
    id: 'kitchen_beep',
    name: 'Beep de Cocina',
    filename: 'kitchen_beep.mp3',
    isPremium: false,
  },
  {
    id: 'chime',
    name: 'Campanilla',
    filename: 'chime.mp3',
    isPremium: true,
  },
  {
    id: 'gong',
    name: 'Gong',
    filename: 'gong.mp3',
    isPremium: true,
  },
];

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'auto',
  defaultSoundId: 'alarm_default',
  keepScreenOn: false,
  vibrationIntensity: 'medium',
  maxSimultaneousTimers: 4,
};

export const STORAGE_KEYS = {
  TIMERS: '@timers',
  HISTORY: '@history',
  SETTINGS: '@settings',
  REWARDED_AD_WATCHED: '@rewarded_ad_watched',
};

export const AD_UNIT_IDS = {
  BANNER: __DEV__
    ? 'ca-app-pub-3940256099942544/6300978111'
    : 'ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX',
  INTERSTITIAL: __DEV__
    ? 'ca-app-pub-3940256099942544/1033173712'
    : 'ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX',
  REWARDED: __DEV__
    ? 'ca-app-pub-3940256099942544/5224354917'
    : 'ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX',
};

export const MAX_FREE_TIMERS = 4;
export const MAX_PREMIUM_TIMERS = 20;
