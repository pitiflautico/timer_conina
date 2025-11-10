import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  SafeAreaView,
} from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { AppSettings } from '../../types';
import { spacing, borderRadius, typography } from '../../constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { storageService } from '../../services/storage';
import { soundService } from '../../services/soundPlayer';
import { vibrationService } from '../../services/vibrationManager';
import { SoundSelector, AdBanner } from '../../components';
import { activateKeepAwake, deactivateKeepAwake } from 'expo-keep-awake';

const SettingsScreen: React.FC = () => {
  const { theme, themeMode, toggleTheme } = useTheme();
  const [settings, setSettings] = useState<AppSettings | null>(null);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    const savedSettings = await storageService.getSettings();
    setSettings(savedSettings);
  };

  const updateSetting = async <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
    if (!settings) return;

    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    await storageService.saveSettings(newSettings);

    // Apply keep awake setting immediately
    if (key === 'keepScreenOn') {
      if (value) {
        activateKeepAwake();
      } else {
        deactivateKeepAwake();
      }
    }
  };

  const handleTestAlarm = async () => {
    if (!settings) return;

    Alert.alert(
      'Prueba de Alarma',
      'Se reproducirá el sonido seleccionado con vibración si está habilitada.',
      [
        {
          text: 'Probar',
          onPress: async () => {
            await soundService.previewSound(settings.defaultSoundId);
            if (settings.vibrationIntensity) {
              await vibrationService.triggerSingle(settings.vibrationIntensity);
            }
          },
        },
        { text: 'Cancelar', style: 'cancel' },
      ]
    );
  };

  if (!settings) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={styles.loadingContainer}>
          <Text style={[styles.loadingText, { color: theme.text }]}>Cargando...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Theme Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Apariencia</Text>

          <View style={[styles.settingCard, { backgroundColor: theme.card }, theme.shadow]}>
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Ionicons name="moon" size={24} color={theme.primary} />
                <Text style={[styles.settingLabel, { color: theme.text }]}>Tema</Text>
              </View>
            </View>

            <View style={styles.themeOptions}>
              {(['light', 'dark', 'auto'] as const).map((mode) => (
                <TouchableOpacity
                  key={mode}
                  style={[
                    styles.themeOption,
                    {
                      backgroundColor: themeMode === mode ? theme.primary : 'transparent',
                      borderColor: theme.border,
                    },
                  ]}
                  onPress={() => toggleTheme(mode)}
                >
                  <Ionicons
                    name={mode === 'light' ? 'sunny' : mode === 'dark' ? 'moon' : 'contrast'}
                    size={20}
                    color={themeMode === mode ? (theme.primary === '#1A1A1A' ? '#FFFFFF' : theme.card) : theme.text}
                  />
                  <Text
                    style={[
                      styles.themeOptionText,
                      {
                        color:
                          themeMode === mode ? (theme.primary === '#1A1A1A' ? '#FFFFFF' : theme.card) : theme.text,
                      },
                    ]}
                  >
                    {mode === 'light' ? 'Claro' : mode === 'dark' ? 'Oscuro' : 'Auto'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {/* Sound Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Sonido</Text>

          <View style={styles.settingCard}>
            <Text style={[styles.settingDescription, { color: theme.textSecondary }]}>
              Sonido predeterminado para nuevos temporizadores
            </Text>
            <SoundSelector
              selectedSoundId={settings.defaultSoundId}
              onSelect={(soundId) => updateSetting('defaultSoundId', soundId)}
            />
          </View>
        </View>

        {/* Display Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Pantalla</Text>

          <View style={[styles.settingCard, { backgroundColor: theme.card }, theme.shadow]}>
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Ionicons name="phone-portrait" size={24} color={theme.primary} />
                <View style={styles.settingTextContainer}>
                  <Text style={[styles.settingLabel, { color: theme.text }]}>Mantener pantalla encendida</Text>
                  <Text style={[styles.settingSubLabel, { color: theme.textSecondary }]}>
                    Evita que la pantalla se apague mientras hay temporizadores activos
                  </Text>
                </View>
              </View>
              <Switch
                value={settings.keepScreenOn}
                onValueChange={(value) => updateSetting('keepScreenOn', value)}
                trackColor={{ false: theme.border, true: theme.success }}
                thumbColor="#FFFFFF"
              />
            </View>
          </View>
        </View>

        {/* Vibration Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Vibración</Text>

          <View style={[styles.settingCard, { backgroundColor: theme.card }, theme.shadow]}>
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Ionicons name="phone-portrait" size={24} color={theme.primary} />
                <Text style={[styles.settingLabel, { color: theme.text }]}>Intensidad</Text>
              </View>
            </View>

            <View style={styles.intensityOptions}>
              {(['light', 'medium', 'heavy'] as const).map((intensity) => (
                <TouchableOpacity
                  key={intensity}
                  style={[
                    styles.intensityOption,
                    {
                      backgroundColor:
                        settings.vibrationIntensity === intensity ? theme.primary : 'transparent',
                      borderColor: theme.border,
                    },
                  ]}
                  onPress={() => {
                    updateSetting('vibrationIntensity', intensity);
                    vibrationService.triggerSingle(intensity);
                  }}
                >
                  <Text
                    style={[
                      styles.intensityText,
                      {
                        color:
                          settings.vibrationIntensity === intensity
                            ? theme.primary === '#1A1A1A'
                              ? '#FFFFFF'
                              : theme.card
                            : theme.text,
                      },
                    ]}
                  >
                    {intensity === 'light' ? 'Suave' : intensity === 'medium' ? 'Media' : 'Fuerte'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {/* Test Section */}
        <View style={styles.section}>
          <TouchableOpacity
            style={[styles.testButton, { backgroundColor: theme.primary }, theme.shadow]}
            onPress={handleTestAlarm}
          >
            <Ionicons name="volume-high" size={24} color={theme.primary === '#1A1A1A' ? '#FFFFFF' : theme.card} />
            <Text
              style={[
                styles.testButtonText,
                { color: theme.primary === '#1A1A1A' ? '#FFFFFF' : theme.card },
              ]}
            >
              Probar Alarma
            </Text>
          </TouchableOpacity>
        </View>

        {/* About Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Acerca de</Text>

          <View style={[styles.settingCard, { backgroundColor: theme.card }, theme.shadow]}>
            <View style={styles.aboutRow}>
              <Text style={[styles.aboutLabel, { color: theme.textSecondary }]}>Versión</Text>
              <Text style={[styles.aboutValue, { color: theme.text }]}>1.0.0</Text>
            </View>
            <View style={[styles.divider, { backgroundColor: theme.border }]} />
            <View style={styles.aboutRow}>
              <Text style={[styles.aboutLabel, { color: theme.textSecondary }]}>Aplicación</Text>
              <Text style={[styles.aboutValue, { color: theme.text }]}>Multi Kitchen Timer</Text>
            </View>
            <View style={[styles.divider, { backgroundColor: theme.border }]} />
            <View style={styles.aboutRow}>
              <Text style={[styles.aboutLabel, { color: theme.textSecondary }]}>Modo</Text>
              <Text style={[styles.aboutValue, { color: theme.text }]}>100% Offline</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Ad Banner - abajo del todo */}
      <View style={styles.adBannerContainer}>
        <AdBanner />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    ...typography.body,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: 150, // Espacio para el anuncio y el menú
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    ...typography.subheading,
    marginBottom: spacing.md,
  },
  settingCard: {
    borderRadius: borderRadius.lg,
    padding: spacing.md,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingTextContainer: {
    marginLeft: spacing.md,
    flex: 1,
  },
  settingLabel: {
    ...typography.body,
    fontWeight: '600',
  },
  settingSubLabel: {
    ...typography.caption,
    marginTop: 2,
  },
  settingDescription: {
    ...typography.caption,
    marginBottom: spacing.md,
  },
  themeOptions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  themeOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    borderWidth: 1,
  },
  themeOptionText: {
    ...typography.caption,
    fontWeight: '600',
  },
  intensityOptions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  intensityOption: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    borderWidth: 1,
  },
  intensityText: {
    ...typography.caption,
    fontWeight: '600',
  },
  testButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.lg,
  },
  testButtonText: {
    ...typography.body,
    fontWeight: '700',
  },
  aboutRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  aboutLabel: {
    ...typography.body,
  },
  aboutValue: {
    ...typography.body,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    marginVertical: spacing.xs,
  },
  adBannerContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
});

export default SettingsScreen;
