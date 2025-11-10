import React, { createContext, useContext, useState, useEffect, ReactNode, useRef } from 'react';
import { Timer, TimerHistory } from '../types';
import { storageService } from '../services/storage';
import { soundService } from '../services/soundPlayer';
import { notificationService } from '../services/notifications';
import { vibrationService } from '../services/vibrationManager';

interface TimerContextType {
  timers: Timer[];
  createTimer: (timer: Omit<Timer, 'id' | 'createdAt' | 'status' | 'remainingTime'>) => Promise<void>;
  startTimer: (id: string) => void;
  pauseTimer: (id: string) => void;
  resetTimer: (id: string) => void;
  deleteTimer: (id: string) => void;
  pauseAllTimers: () => void;
  resumeAllTimers: () => void;
  updateTimer: (id: string, updates: Partial<Timer>) => void;
}

const TimerContext = createContext<TimerContextType | undefined>(undefined);

export const TimerProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [timers, setTimers] = useState<Timer[]>([]);
  const intervalRefs = useRef<Map<string, NodeJS.Timeout>>(new Map());

  useEffect(() => {
    loadTimers();
    return () => {
      // Clear all intervals on unmount
      intervalRefs.current.forEach((interval) => clearInterval(interval));
    };
  }, []);

  const loadTimers = async () => {
    const savedTimers = await storageService.getTimers();
    setTimers(savedTimers);

    // Restart active timers
    savedTimers.forEach((timer) => {
      if (timer.status === 'active') {
        startTimerInterval(timer);
      }
    });
  };

  const saveTimers = async (newTimers: Timer[]) => {
    await storageService.saveTimers(newTimers);
  };

  const createTimer = async (timerData: Omit<Timer, 'id' | 'createdAt' | 'status' | 'remainingTime'>) => {
    const newTimer: Timer = {
      ...timerData,
      id: Date.now().toString(),
      createdAt: Date.now(),
      status: 'idle',
      remainingTime: timerData.duration,
    };

    const updatedTimers = [...timers, newTimer];
    setTimers(updatedTimers);
    await saveTimers(updatedTimers);

    // Auto-start the timer
    startTimer(newTimer.id);
  };

  const startTimerInterval = (timer: Timer) => {
    // Clear existing interval if any
    const existingInterval = intervalRefs.current.get(timer.id);
    if (existingInterval) {
      clearInterval(existingInterval);
    }

    const interval = setInterval(() => {
      setTimers((prevTimers) => {
        const updatedTimers = prevTimers.map((t) => {
          if (t.id === timer.id && t.status === 'active') {
            const newRemainingTime = t.remainingTime - 1;

            if (newRemainingTime <= 0) {
              // Timer completed
              clearInterval(interval);
              intervalRefs.current.delete(timer.id);
              handleTimerComplete(t);
              return {
                ...t,
                remainingTime: 0,
                status: 'completed' as const,
                completedAt: Date.now(),
              };
            }

            return { ...t, remainingTime: newRemainingTime };
          }
          return t;
        });
        saveTimers(updatedTimers);
        return updatedTimers;
      });
    }, 1000);

    intervalRefs.current.set(timer.id, interval);
  };

  const handleTimerComplete = async (timer: Timer) => {
    // Play sound
    await soundService.playAlarm(timer.soundId);

    // Trigger vibration
    if (timer.vibrationEnabled) {
      vibrationService.triggerPattern();
    }

    // Send notification
    await notificationService.sendTimerCompleteNotification(timer);

    // Save to history
    const historyItem: TimerHistory = {
      id: Date.now().toString(),
      name: timer.name,
      duration: timer.duration,
      soundId: timer.soundId,
      color: timer.color,
      completedAt: Date.now(),
      vibrationEnabled: timer.vibrationEnabled,
    };
    await storageService.addHistoryItem(historyItem);
  };

  const startTimer = (id: string) => {
    setTimers((prevTimers) => {
      const updatedTimers = prevTimers.map((timer) => {
        if (timer.id === id) {
          const updatedTimer = {
            ...timer,
            status: 'active' as const,
            startedAt: timer.startedAt || Date.now(),
          };
          startTimerInterval(updatedTimer);
          return updatedTimer;
        }
        return timer;
      });
      saveTimers(updatedTimers);
      return updatedTimers;
    });
  };

  const pauseTimer = (id: string) => {
    const interval = intervalRefs.current.get(id);
    if (interval) {
      clearInterval(interval);
      intervalRefs.current.delete(id);
    }

    setTimers((prevTimers) => {
      const updatedTimers = prevTimers.map((timer) =>
        timer.id === id ? { ...timer, status: 'paused' as const } : timer
      );
      saveTimers(updatedTimers);
      return updatedTimers;
    });
  };

  const resetTimer = (id: string) => {
    const interval = intervalRefs.current.get(id);
    if (interval) {
      clearInterval(interval);
      intervalRefs.current.delete(id);
    }

    setTimers((prevTimers) => {
      const updatedTimers = prevTimers.map((timer) =>
        timer.id === id
          ? {
              ...timer,
              remainingTime: timer.duration,
              status: 'idle' as const,
              startedAt: undefined,
              completedAt: undefined,
            }
          : timer
      );
      saveTimers(updatedTimers);
      return updatedTimers;
    });
  };

  const deleteTimer = (id: string) => {
    const interval = intervalRefs.current.get(id);
    if (interval) {
      clearInterval(interval);
      intervalRefs.current.delete(id);
    }

    setTimers((prevTimers) => {
      const updatedTimers = prevTimers.filter((timer) => timer.id !== id);
      saveTimers(updatedTimers);
      return updatedTimers;
    });

    // Stop sound if playing
    soundService.stopAlarm();
  };

  const pauseAllTimers = () => {
    timers.forEach((timer) => {
      if (timer.status === 'active') {
        pauseTimer(timer.id);
      }
    });
  };

  const resumeAllTimers = () => {
    timers.forEach((timer) => {
      if (timer.status === 'paused') {
        startTimer(timer.id);
      }
    });
  };

  const updateTimer = (id: string, updates: Partial<Timer>) => {
    setTimers((prevTimers) => {
      const updatedTimers = prevTimers.map((timer) =>
        timer.id === id ? { ...timer, ...updates } : timer
      );
      saveTimers(updatedTimers);
      return updatedTimers;
    });
  };

  return (
    <TimerContext.Provider
      value={{
        timers,
        createTimer,
        startTimer,
        pauseTimer,
        resetTimer,
        deleteTimer,
        pauseAllTimers,
        resumeAllTimers,
        updateTimer,
      }}
    >
      {children}
    </TimerContext.Provider>
  );
};

export const useTimers = (): TimerContextType => {
  const context = useContext(TimerContext);
  if (!context) {
    throw new Error('useTimers must be used within TimerProvider');
  }
  return context;
};
