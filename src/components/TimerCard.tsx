import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { Timer } from '../types';
import { useTheme } from '../contexts/ThemeContext';
import { spacing, borderRadius, typography } from '../constants/theme';
import { Ionicons } from '@expo/vector-icons';

interface TimerCardProps {
  timer: Timer;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
  onDelete: () => void;
}

export const TimerCard: React.FC<TimerCardProps> = ({
  timer,
  onStart,
  onPause,
  onReset,
  onDelete,
}) => {
  const { theme } = useTheme();

  const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const getProgress = (): number => {
    return (timer.remainingTime / timer.duration) * 100;
  };

  const isActive = timer.status === 'active';
  const isPaused = timer.status === 'paused';
  const isCompleted = timer.status === 'completed';

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.card, borderColor: timer.color },
        theme.shadow,
      ]}
    >
      {/* Color Indicator */}
      <View style={[styles.colorIndicator, { backgroundColor: timer.color }]} />

      {/* Timer Info */}
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={[styles.name, { color: theme.text }]} numberOfLines={1}>
            {timer.name}
          </Text>
          <TouchableOpacity onPress={onDelete} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Ionicons name="close-circle" size={24} color={theme.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Time Display */}
        <Text style={[styles.time, { color: isCompleted ? theme.success : timer.color }]}>
          {formatTime(timer.remainingTime)}
        </Text>

        {/* Progress Bar */}
        <View style={[styles.progressBarContainer, { backgroundColor: theme.border }]}>
          <View
            style={[
              styles.progressBar,
              {
                backgroundColor: isCompleted ? theme.success : timer.color,
                width: `${getProgress()}%`,
              },
            ]}
          />
        </View>

        {/* Status & Duration */}
        <View style={styles.footer}>
          <View style={styles.statusContainer}>
            <View
              style={[
                styles.statusDot,
                {
                  backgroundColor: isActive
                    ? theme.success
                    : isPaused
                    ? theme.warning
                    : isCompleted
                    ? theme.success
                    : theme.textSecondary,
                },
              ]}
            />
            <Text style={[styles.statusText, { color: theme.textSecondary }]}>
              {isActive ? 'Activo' : isPaused ? 'Pausado' : isCompleted ? 'Completado' : 'Inactivo'}
            </Text>
          </View>
          <Text style={[styles.durationText, { color: theme.textSecondary }]}>
            {formatTime(timer.duration)}
          </Text>
        </View>

        {/* Controls */}
        <View style={styles.controls}>
          {!isCompleted && (
            <>
              <TouchableOpacity
                style={[styles.controlButton, { backgroundColor: timer.color }]}
                onPress={isActive ? onPause : onStart}
              >
                <Ionicons name={isActive ? 'pause' : 'play'} size={20} color="#FFFFFF" />
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.controlButton, { backgroundColor: theme.border }]}
                onPress={onReset}
              >
                <Ionicons name="reload" size={20} color={theme.text} />
              </TouchableOpacity>
            </>
          )}
          {isCompleted && (
            <TouchableOpacity
              style={[styles.controlButton, styles.fullWidthButton, { backgroundColor: theme.success }]}
              onPress={onReset}
            >
              <Ionicons name="checkmark-circle" size={20} color="#FFFFFF" />
              <Text style={styles.buttonText}>Reiniciar</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: borderRadius.lg,
    marginHorizontal: spacing.md,
    marginBottom: spacing.md,
    borderLeftWidth: 4,
    overflow: 'hidden',
  },
  colorIndicator: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
  },
  content: {
    padding: spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  name: {
    ...typography.subheading,
    flex: 1,
    marginRight: spacing.sm,
  },
  time: {
    ...typography.timerMedium,
    marginBottom: spacing.sm,
  },
  progressBarContainer: {
    height: 6,
    borderRadius: borderRadius.sm,
    overflow: 'hidden',
    marginBottom: spacing.sm,
  },
  progressBar: {
    height: '100%',
    borderRadius: borderRadius.sm,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: spacing.xs,
  },
  statusText: {
    ...typography.caption,
  },
  durationText: {
    ...typography.caption,
  },
  controls: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  controlButton: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  fullWidthButton: {
    gap: spacing.xs,
  },
  buttonText: {
    color: '#FFFFFF',
    ...typography.body,
    fontWeight: '600',
  },
});
