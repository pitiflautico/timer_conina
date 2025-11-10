import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, Animated } from 'react-native';
import { Timer } from '../types';
import { useTheme } from '../contexts/ThemeContext';
import { spacing, borderRadius, typography } from '../constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { soundService } from '../services/soundPlayer';

interface AlarmModalProps {
  visible: boolean;
  timer: Timer | null;
  onDismiss: () => void;
}

export const AlarmModal: React.FC<AlarmModalProps> = ({ visible, timer, onDismiss }) => {
  const { theme } = useTheme();
  const pulseAnim = React.useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (visible) {
      // Start pulse animation
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.1,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [visible]);

  const handleDismiss = async () => {
    await soundService.stopAlarm();
    onDismiss();
  };

  if (!timer) return null;

  return (
    <Modal visible={visible} animationType="fade" transparent={true} onRequestClose={handleDismiss}>
      <View style={styles.overlay}>
        <View style={[styles.container, { backgroundColor: theme.card }, theme.shadow]}>
          {/* Animated Bell Icon */}
          <Animated.View
            style={[
              styles.iconContainer,
              { backgroundColor: timer.color, transform: [{ scale: pulseAnim }] },
            ]}
          >
            <Ionicons name="alarm" size={64} color="#FFFFFF" />
          </Animated.View>

          {/* Timer Name */}
          <Text style={[styles.title, { color: theme.text }]}>¡Tiempo Completado!</Text>
          <Text style={[styles.timerName, { color: timer.color }]}>{timer.name}</Text>

          {/* Message */}
          <Text style={[styles.message, { color: theme.textSecondary }]}>
            Tu temporizador ha finalizado. ¡Es hora de revisar tu plato!
          </Text>

          {/* Dismiss Button */}
          <TouchableOpacity
            style={[styles.dismissButton, { backgroundColor: timer.color }]}
            onPress={handleDismiss}
          >
            <Ionicons name="checkmark-circle" size={24} color="#FFFFFF" />
            <Text style={styles.dismissButtonText}>Entendido</Text>
          </TouchableOpacity>

          {/* Snooze Button (Optional) */}
          <TouchableOpacity style={[styles.snoozeButton, { borderColor: theme.border }]} onPress={handleDismiss}>
            <Text style={[styles.snoozeButtonText, { color: theme.textSecondary }]}>Detener Alarma</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  container: {
    width: '100%',
    maxWidth: 400,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    alignItems: 'center',
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  title: {
    ...typography.heading,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  timerName: {
    ...typography.title,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  message: {
    ...typography.body,
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
  dismissButton: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  dismissButtonText: {
    ...typography.body,
    color: '#FFFFFF',
    fontWeight: '700',
  },
  snoozeButton: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
  },
  snoozeButtonText: {
    ...typography.body,
    fontWeight: '600',
  },
});
