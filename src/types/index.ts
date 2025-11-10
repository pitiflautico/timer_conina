export interface Timer {
  id: string;
  name: string;
  duration: number; // in seconds
  remainingTime: number; // in seconds
  status: 'active' | 'paused' | 'completed' | 'idle';
  color: string;
  soundId: string;
  vibrationEnabled: boolean;
  createdAt: number;
  startedAt?: number;
  completedAt?: number;
}

export interface Sound {
  id: string;
  name: string;
  filename: string;
  isPremium: boolean;
}

export interface TimerHistory {
  id: string;
  name: string;
  duration: number;
  soundId: string;
  color: string;
  completedAt: number;
  vibrationEnabled: boolean;
}

export interface AppSettings {
  theme: 'light' | 'dark' | 'auto';
  defaultSoundId: string;
  keepScreenOn: boolean;
  vibrationIntensity: 'light' | 'medium' | 'heavy';
  maxSimultaneousTimers: number;
}

export type RootStackParamList = {
  MainTabs: undefined;
  NewTimer: { editTimer?: Timer } | undefined;
  AlarmModal: { timer: Timer };
};

export type MainTabParamList = {
  Home: undefined;
  History: undefined;
  Settings: undefined;
};
