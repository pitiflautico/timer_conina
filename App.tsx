import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { ThemeProvider } from './src/contexts/ThemeContext';
import { TimerProvider } from './src/contexts/TimerContext';
import { AppNavigator } from './src/navigation/AppNavigator';
import { soundService } from './src/services/soundPlayer';
import { notificationService } from './src/services/notifications';
import { adsManager } from './src/services/adsManager';

// Keep splash screen visible while loading
SplashScreen.preventAutoHideAsync();

export default function App() {
  const [appIsReady, setAppIsReady] = useState(false);

  useEffect(() => {
    async function initializeApp() {
      try {
        // Initialize services
        await Promise.all([
          soundService.initialize(),
          notificationService.initialize(),
          adsManager.initialize(),
        ]);

        // Wait a bit to ensure everything is loaded
        await new Promise((resolve) => setTimeout(resolve, 1000));
      } catch (error) {
        console.error('Error initializing app:', error);
      } finally {
        setAppIsReady(true);
        await SplashScreen.hideAsync();
      }
    }

    initializeApp();

    // Cleanup on unmount
    return () => {
      soundService.cleanup();
    };
  }, []);

  if (!appIsReady) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider>
        <TimerProvider>
          <NavigationContainer>
            <StatusBar style="auto" />
            <AppNavigator />
          </NavigationContainer>
        </TimerProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
