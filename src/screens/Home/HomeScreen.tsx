import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  StatusBar,
  SafeAreaView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useTheme } from '../../contexts/ThemeContext';
import { useTimers } from '../../contexts/TimerContext';
import { RootStackParamList, Timer } from '../../types';
import { spacing, borderRadius, typography } from '../../constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { TimerCard, AlarmModal, AdBanner } from '../../components';
import { LinearGradient } from 'expo-linear-gradient';

type HomeScreenNavigationProp = StackNavigationProp<RootStackParamList, 'MainTabs'>;

const HomeScreen: React.FC = () => {
  const navigation = useNavigation<HomeScreenNavigationProp>();
  const { theme, isDark } = useTheme();
  const { timers, startTimer, pauseTimer, resetTimer, deleteTimer, pauseAllTimers, resumeAllTimers } = useTimers();
  const [alarmTimer, setAlarmTimer] = useState<Timer | null>(null);
  const [showAlarmModal, setShowAlarmModal] = useState(false);

  useEffect(() => {
    // Check for completed timers
    const completedTimer = timers.find((t) => t.status === 'completed' && !t.completedAt);
    if (completedTimer) {
      setAlarmTimer(completedTimer);
      setShowAlarmModal(true);
    }
  }, [timers]);

  const handleCreateTimer = () => {
    navigation.navigate('NewTimer');
  };

  const handleDismissAlarm = () => {
    setShowAlarmModal(false);
    setAlarmTimer(null);
  };

  const hasActiveTimers = timers.some((t) => t.status === 'active');
  const hasPausedTimers = timers.some((t) => t.status === 'paused');

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <View style={[styles.emptyIconContainer, { backgroundColor: theme.border }]}>
        <Ionicons name="timer-outline" size={64} color={theme.textSecondary} />
      </View>
      <Text style={[styles.emptyTitle, { color: theme.text }]}>No hay temporizadores activos</Text>
      <Text style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
        Toca el botón + para crear tu primer temporizador
      </Text>
    </View>
  );

  const renderHeader = () => (
    <View style={styles.header}>
      <View>
        <Text style={[styles.greeting, { color: theme.textSecondary }]}>Multi Kitchen Timer</Text>
        <Text style={[styles.title, { color: theme.text }]}>Mis Temporizadores</Text>
      </View>
      {timers.length > 0 && (
        <View style={styles.stats}>
          <View style={[styles.statBadge, { backgroundColor: theme.success + '20' }]}>
            <Text style={[styles.statNumber, { color: theme.success }]}>{timers.filter((t) => t.status === 'active').length}</Text>
            <Text style={[styles.statLabel, { color: theme.success }]}>Activos</Text>
          </View>
        </View>
      )}
    </View>
  );

  const renderControlButtons = () => {
    if (timers.length === 0) return null;

    return (
      <View style={styles.controlButtons}>
        {hasActiveTimers && (
          <TouchableOpacity
            style={[styles.controlButton, { backgroundColor: theme.warning + '20', borderColor: theme.warning }]}
            onPress={pauseAllTimers}
          >
            <Ionicons name="pause" size={20} color={theme.warning} />
            <Text style={[styles.controlButtonText, { color: theme.warning }]}>Pausar Todos</Text>
          </TouchableOpacity>
        )}
        {hasPausedTimers && (
          <TouchableOpacity
            style={[styles.controlButton, { backgroundColor: theme.success + '20', borderColor: theme.success }]}
            onPress={resumeAllTimers}
          >
            <Ionicons name="play" size={20} color={theme.success} />
            <Text style={[styles.controlButtonText, { color: theme.success }]}>Reanudar Todos</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.background} />

      {renderHeader()}

      <FlatList
        data={timers}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TimerCard
            timer={item}
            onStart={() => startTimer(item.id)}
            onPause={() => pauseTimer(item.id)}
            onReset={() => resetTimer(item.id)}
            onDelete={() => deleteTimer(item.id)}
          />
        )}
        contentContainerStyle={[
          styles.listContent,
          timers.length === 0 && styles.emptyListContent,
        ]}
        ListEmptyComponent={renderEmptyState}
        ListHeaderComponent={renderControlButtons}
      />

      {/* Floating Action Button - encima del menú */}
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: theme.primary }, theme.shadow]}
        onPress={handleCreateTimer}
      >
        <Ionicons name="add" size={32} color={theme.primary === '#1A1A1A' ? '#FFFFFF' : theme.card} />
      </TouchableOpacity>

      {/* Ad Banner - abajo del todo */}
      <View style={styles.adBannerContainer}>
        <AdBanner />
      </View>

      {/* Alarm Modal */}
      <AlarmModal visible={showAlarmModal} timer={alarmTimer} onDismiss={handleDismissAlarm} />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
  },
  greeting: {
    ...typography.caption,
    marginBottom: 4,
  },
  title: {
    ...typography.title,
  },
  stats: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  statBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    minWidth: 60,
  },
  statNumber: {
    ...typography.heading,
    fontWeight: '700',
  },
  statLabel: {
    ...typography.small,
    fontWeight: '600',
  },
  controlButtons: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
  },
  controlButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    borderWidth: 1,
  },
  controlButtonText: {
    ...typography.body,
    fontWeight: '600',
  },
  listContent: {
    paddingTop: spacing.sm,
    paddingBottom: 150, // Espacio para el anuncio y el menú
  },
  emptyListContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  emptyIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  emptyTitle: {
    ...typography.heading,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  emptySubtitle: {
    ...typography.body,
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    bottom: 110, // Encima del menú (50px) y del anuncio (50px) + margen
    right: spacing.lg,
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  adBannerContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
});

export default HomeScreen;
