import { Audio } from 'expo-av';
import { AVAILABLE_SOUNDS } from '../constants';

class SoundService {
  private currentSound: Audio.Sound | null = null;
  private sounds: Map<string, Audio.Sound> = new Map();
  private isPlaying: boolean = false;

  async initialize(): Promise<void> {
    try {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        playsInSilentModeIOS: true,
        staysActiveInBackground: true,
        shouldDuckAndroid: true,
        playThroughEarpieceAndroid: false,
      });
    } catch (error) {
      console.error('Error initializing audio:', error);
    }
  }

  private async loadSound(soundId: string): Promise<Audio.Sound | null> {
    try {
      const soundInfo = AVAILABLE_SOUNDS.find((s) => s.id === soundId);
      if (!soundInfo) {
        console.error('Sound not found:', soundId);
        return null;
      }

      // Map sound IDs to require statements
      const soundMap: Record<string, any> = {
        alarm_default: require('../../assets/sounds/alarm_default.mp3'),
        bell_soft: require('../../assets/sounds/bell_soft.mp3'),
        oven_timer: require('../../assets/sounds/oven_timer.mp3'),
        kitchen_beep: require('../../assets/sounds/kitchen_beep.mp3'),
        chime: require('../../assets/sounds/chime.mp3'),
        gong: require('../../assets/sounds/gong.mp3'),
      };

      const soundFile = soundMap[soundId];
      if (!soundFile) {
        console.error('Sound file not found:', soundId);
        return null;
      }

      const { sound } = await Audio.Sound.createAsync(soundFile, {
        isLooping: true,
        volume: 1.0,
      });

      return sound;
    } catch (error) {
      console.error('Error loading sound:', error);
      return null;
    }
  }

  async playAlarm(soundId: string): Promise<void> {
    try {
      // Stop any currently playing sound
      await this.stopAlarm();

      const sound = await this.loadSound(soundId);
      if (!sound) return;

      this.currentSound = sound;
      await sound.playAsync();
      this.isPlaying = true;
    } catch (error) {
      console.error('Error playing alarm:', error);
    }
  }

  async stopAlarm(): Promise<void> {
    try {
      if (this.currentSound) {
        await this.currentSound.stopAsync();
        await this.currentSound.unloadAsync();
        this.currentSound = null;
        this.isPlaying = false;
      }
    } catch (error) {
      console.error('Error stopping alarm:', error);
    }
  }

  async previewSound(soundId: string): Promise<void> {
    try {
      const sound = await this.loadSound(soundId);
      if (!sound) return;

      await sound.setIsLoopingAsync(false);
      await sound.playAsync();

      // Auto-stop after 3 seconds
      setTimeout(async () => {
        try {
          await sound.stopAsync();
          await sound.unloadAsync();
        } catch (error) {
          console.error('Error stopping preview:', error);
        }
      }, 3000);
    } catch (error) {
      console.error('Error previewing sound:', error);
    }
  }

  getIsPlaying(): boolean {
    return this.isPlaying;
  }

  async cleanup(): Promise<void> {
    await this.stopAlarm();
    // Unload all cached sounds
    for (const sound of this.sounds.values()) {
      try {
        await sound.unloadAsync();
      } catch (error) {
        console.error('Error unloading sound:', error);
      }
    }
    this.sounds.clear();
  }
}

export const soundService = new SoundService();
