import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Switch,
  Alert,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useTheme } from '../../contexts/ThemeContext';
import { useTimers } from '../../contexts/TimerContext';
import { RootStackParamList } from '../../types';
import { spacing, borderRadius, typography } from '../../constants/theme';
import { TIMER_COLORS, MAX_FREE_TIMERS } from '../../constants';
import { Ionicons } from '@expo/vector-icons';
import { SoundSelector } from '../../components';
import { adsManager } from '../../services/adsManager';
import { storageService } from '../../services/storage';

type NewTimerScreenNavigationProp = StackNavigationProp<RootStackParamList, 'NewTimer'>;

const NewTimerScreen: React.FC = () => {
  const navigation = useNavigation<NewTimerScreenNavigationProp>();
  const { theme } = useTheme();
  const { timers, createTimer } = useTimers();

  const [name, setName] = useState('');
  const [hours, setHours] = useState('0');
  const [minutes, setMinutes] = useState('5');
  const [seconds, setSeconds] = useState('0');
  const [selectedColor, setSelectedColor] = useState(TIMER_COLORS[0]);
  const [selectedSoundId, setSelectedSoundId] = useState('alarm_default');
  const [vibrationEnabled, setVibrationEnabled] = useState(true);
  const [isCreating, setIsCreating] = useState(false);

  const handleCreateTimer = async () => {
    // Validation
    if (!name.trim()) {
      Alert.alert('Error', 'Por favor ingresa un nombre para el temporizador');
      return;
    }

    const totalSeconds = parseInt(hours || '0') * 3600 + parseInt(minutes || '0') * 60 + parseInt(seconds || '0');

    if (totalSeconds <= 0) {
      Alert.alert('Error', 'La duración debe ser mayor a 0');
      return;
    }

    if (totalSeconds > 86400) {
      // 24 hours
      Alert.alert('Error', 'La duración máxima es 24 horas');
      return;
    }

    // Check timer limit
    const hasUnlockedPremium = await storageService.getRewardedAdStatus();
    if (timers.length >= MAX_FREE_TIMERS && !hasUnlockedPremium) {
      Alert.alert(
        'Límite Alcanzado',
        `Puedes tener hasta ${MAX_FREE_TIMERS} temporizadores simultáneos. Mira un anuncio para desbloquear más.`,
        [
          {
            text: 'Ver Anuncio',
            onPress: async () => {
              const success = await adsManager.showRewardedAd();
              if (success) {
                proceedToCreateTimer(totalSeconds);
              }
            },
          },
          { text: 'Cancelar', style: 'cancel' },
        ]
      );
      return;
    }

    await proceedToCreateTimer(totalSeconds);
  };

  const proceedToCreateTimer = async (totalSeconds: number) => {
    setIsCreating(true);

    try {
      await createTimer({
        name: name.trim(),
        duration: totalSeconds,
        color: selectedColor,
        soundId: selectedSoundId,
        vibrationEnabled,
      });

      // Show interstitial ad occasionally
      if (Math.random() > 0.5) {
        await adsManager.showInterstitialAd();
      }

      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', 'No se pudo crear el temporizador');
      console.error('Error creating timer:', error);
    } finally {
      setIsCreating(false);
    }
  };

  const handleNumberInput = (value: string, setter: (val: string) => void, max: number) => {
    const numValue = parseInt(value || '0');
    if (numValue >= 0 && numValue <= max) {
      setter(value);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          {/* Timer Name */}
          <View style={styles.section}>
            <Text style={[styles.label, { color: theme.text }]}>Nombre del Temporizador</Text>
            <TextInput
              style={[styles.input, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]}
              placeholder="Ej: Pizza en el horno"
              placeholderTextColor={theme.textSecondary}
              value={name}
              onChangeText={setName}
              maxLength={50}
            />
          </View>

          {/* Duration */}
          <View style={styles.section}>
            <Text style={[styles.label, { color: theme.text }]}>Duración</Text>
            <View style={styles.durationContainer}>
              <View style={styles.timeInputContainer}>
                <TextInput
                  style={[styles.timeInput, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]}
                  keyboardType="number-pad"
                  maxLength={2}
                  value={hours}
                  onChangeText={(val) => handleNumberInput(val, setHours, 23)}
                  selectTextOnFocus
                />
                <Text style={[styles.timeLabel, { color: theme.textSecondary }]}>horas</Text>
              </View>

              <Text style={[styles.timeSeparator, { color: theme.text }]}>:</Text>

              <View style={styles.timeInputContainer}>
                <TextInput
                  style={[styles.timeInput, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]}
                  keyboardType="number-pad"
                  maxLength={2}
                  value={minutes}
                  onChangeText={(val) => handleNumberInput(val, setMinutes, 59)}
                  selectTextOnFocus
                />
                <Text style={[styles.timeLabel, { color: theme.textSecondary }]}>min</Text>
              </View>

              <Text style={[styles.timeSeparator, { color: theme.text }]}>:</Text>

              <View style={styles.timeInputContainer}>
                <TextInput
                  style={[styles.timeInput, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]}
                  keyboardType="number-pad"
                  maxLength={2}
                  value={seconds}
                  onChangeText={(val) => handleNumberInput(val, setSeconds, 59)}
                  selectTextOnFocus
                />
                <Text style={[styles.timeLabel, { color: theme.textSecondary }]}>seg</Text>
              </View>
            </View>

            {/* Quick Presets */}
            <View style={styles.presetsContainer}>
              {[
                { label: '5 min', m: 5 },
                { label: '10 min', m: 10 },
                { label: '15 min', m: 15 },
                { label: '30 min', m: 30 },
                { label: '1 hora', h: 1 },
              ].map((preset, index) => (
                <TouchableOpacity
                  key={index}
                  style={[styles.presetButton, { backgroundColor: theme.card, borderColor: theme.border }]}
                  onPress={() => {
                    setHours(preset.h?.toString() || '0');
                    setMinutes(preset.m?.toString() || '0');
                    setSeconds('0');
                  }}
                >
                  <Text style={[styles.presetText, { color: theme.text }]}>{preset.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Color Selection */}
          <View style={styles.section}>
            <Text style={[styles.label, { color: theme.text }]}>Color Identificador</Text>
            <View style={styles.colorsContainer}>
              {TIMER_COLORS.map((color) => (
                <TouchableOpacity
                  key={color}
                  style={[
                    styles.colorOption,
                    { backgroundColor: color },
                    selectedColor === color && styles.selectedColor,
                  ]}
                  onPress={() => setSelectedColor(color)}
                >
                  {selectedColor === color && <Ionicons name="checkmark" size={24} color="#FFFFFF" />}
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Sound Selection */}
          <View style={styles.section}>
            <Text style={[styles.label, { color: theme.text }]}>Sonido de Alarma</Text>
            <SoundSelector selectedSoundId={selectedSoundId} onSelect={setSelectedSoundId} />
          </View>

          {/* Vibration Toggle */}
          <View style={styles.section}>
            <View
              style={[
                styles.toggleContainer,
                { backgroundColor: theme.card, borderColor: theme.border },
                theme.shadow,
              ]}
            >
              <View style={styles.toggleContent}>
                <Ionicons name="phone-portrait" size={24} color={theme.primary} />
                <View style={styles.toggleTextContainer}>
                  <Text style={[styles.toggleLabel, { color: theme.text }]}>Vibración</Text>
                  <Text style={[styles.toggleDescription, { color: theme.textSecondary }]}>
                    Vibrar cuando la alarma suene
                  </Text>
                </View>
              </View>
              <Switch
                value={vibrationEnabled}
                onValueChange={setVibrationEnabled}
                trackColor={{ false: theme.border, true: selectedColor }}
                thumbColor="#FFFFFF"
              />
            </View>
          </View>

          {/* Create Button */}
          <TouchableOpacity
            style={[styles.createButton, { backgroundColor: selectedColor }, theme.shadow]}
            onPress={handleCreateTimer}
            disabled={isCreating}
          >
            <Ionicons name="alarm-outline" size={24} color="#FFFFFF" />
            <Text style={styles.createButtonText}>
              {isCreating ? 'Creando...' : 'Iniciar Temporizador'}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
  },
  section: {
    marginBottom: spacing.xl,
  },
  label: {
    ...typography.subheading,
    marginBottom: spacing.sm,
  },
  input: {
    borderWidth: 1,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    ...typography.body,
  },
  durationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  timeInputContainer: {
    alignItems: 'center',
  },
  timeInput: {
    width: 70,
    borderWidth: 1,
    borderRadius: borderRadius.md,
    padding: spacing.sm,
    textAlign: 'center',
    ...typography.timerMedium,
  },
  timeLabel: {
    ...typography.caption,
    marginTop: spacing.xs,
  },
  timeSeparator: {
    ...typography.timerMedium,
    marginHorizontal: spacing.sm,
  },
  presetsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  presetButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    borderWidth: 1,
  },
  presetText: {
    ...typography.caption,
    fontWeight: '600',
  },
  colorsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  colorOption: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedColor: {
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  toggleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
  },
  toggleContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  toggleTextContainer: {
    marginLeft: spacing.md,
    flex: 1,
  },
  toggleLabel: {
    ...typography.body,
    fontWeight: '600',
    marginBottom: 2,
  },
  toggleDescription: {
    ...typography.caption,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.lg,
    marginTop: spacing.lg,
  },
  createButtonText: {
    ...typography.body,
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 18,
  },
});

export default NewTimerScreen;
