import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  SafeAreaView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useTheme } from '../../contexts/ThemeContext';
import { useTimers } from '../../contexts/TimerContext';
import { RootStackParamList, TimerHistory } from '../../types';
import { spacing, borderRadius, typography } from '../../constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { storageService } from '../../services/storage';
import { AdBanner } from '../../components';
import { AVAILABLE_SOUNDS } from '../../constants';

type HistoryScreenNavigationProp = StackNavigationProp<RootStackParamList, 'MainTabs'>;

const HistoryScreen: React.FC = () => {
  const navigation = useNavigation<HistoryScreenNavigationProp>();
  const { theme } = useTheme();
  const { createTimer } = useTimers();
  const [history, setHistory] = useState<TimerHistory[]>([]);
  const [stats, setStats] = useState({ total: 0, avgDuration: 0, mostUsed: '' });

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    const historyData = await storageService.getHistory();
    setHistory(historyData);
    calculateStats(historyData);
  };

  const calculateStats = (historyData: TimerHistory[]) => {
    if (historyData.length === 0) {
      setStats({ total: 0, avgDuration: 0, mostUsed: '' });
      return;
    }

    const total = historyData.length;
    const totalDuration = historyData.reduce((sum, item) => sum + item.duration, 0);
    const avgDuration = Math.round(totalDuration / total / 60); // in minutes

    // Find most used timer name
    const nameCount: Record<string, number> = {};
    historyData.forEach((item) => {
      nameCount[item.name] = (nameCount[item.name] || 0) + 1;
    });
    const mostUsed = Object.keys(nameCount).reduce((a, b) => (nameCount[a] > nameCount[b] ? a : b), '');

    setStats({ total, avgDuration, mostUsed });
  };

  const formatDate = (timestamp: number): string => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
    const diffInHours = diffInMs / (1000 * 60 * 60);

    if (diffInHours < 24) {
      return `Hoy ${date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}`;
    } else if (diffInHours < 48) {
      return `Ayer ${date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}`;
    } else {
      return date.toLocaleDateString('es-ES', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
    }
  };

  const formatDuration = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);

    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  const handleRepeatTimer = async (item: TimerHistory) => {
    try {
      await createTimer({
        name: item.name,
        duration: item.duration,
        color: item.color,
        soundId: item.soundId,
        vibrationEnabled: item.vibrationEnabled,
      });
      Alert.alert('Éxito', 'Temporizador creado y iniciado');
    } catch (error) {
      Alert.alert('Error', 'No se pudo crear el temporizador');
    }
  };

  const handleClearHistory = () => {
    Alert.alert('Confirmar', '¿Estás seguro de que deseas borrar todo el historial?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Borrar',
        style: 'destructive',
        onPress: async () => {
          await storageService.clearHistory();
          await loadHistory();
        },
      },
    ]);
  };

  const getSoundName = (soundId: string): string => {
    return AVAILABLE_SOUNDS.find((s) => s.id === soundId)?.name || soundId;
  };

  const renderStatsCard = () => (
    <View style={[styles.statsCard, { backgroundColor: theme.card }, theme.shadow]}>
      <View style={styles.statItem}>
        <Ionicons name="timer" size={24} color={theme.primary} />
        <Text style={[styles.statValue, { color: theme.text }]}>{stats.total}</Text>
        <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Total</Text>
      </View>
      <View style={styles.statItem}>
        <Ionicons name="time" size={24} color={theme.primary} />
        <Text style={[styles.statValue, { color: theme.text }]}>{stats.avgDuration}m</Text>
        <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Promedio</Text>
      </View>
      <View style={styles.statItem}>
        <Ionicons name="star" size={24} color={theme.primary} />
        <Text style={[styles.statValue, { color: theme.text }]} numberOfLines={1}>
          {stats.mostUsed || '-'}
        </Text>
        <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Más Usado</Text>
      </View>
    </View>
  );

  const renderHistoryItem = ({ item }: { item: TimerHistory }) => (
    <View style={[styles.historyItem, { backgroundColor: theme.card, borderLeftColor: item.color }, theme.shadow]}>
      <View style={styles.historyContent}>
        <View style={styles.historyHeader}>
          <Text style={[styles.historyName, { color: theme.text }]} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={[styles.historyDate, { color: theme.textSecondary }]}>{formatDate(item.completedAt)}</Text>
        </View>

        <View style={styles.historyDetails}>
          <View style={styles.detailItem}>
            <Ionicons name="time-outline" size={16} color={theme.textSecondary} />
            <Text style={[styles.detailText, { color: theme.textSecondary }]}>{formatDuration(item.duration)}</Text>
          </View>
          <View style={styles.detailItem}>
            <Ionicons name="musical-notes-outline" size={16} color={theme.textSecondary} />
            <Text style={[styles.detailText, { color: theme.textSecondary }]} numberOfLines={1}>
              {getSoundName(item.soundId)}
            </Text>
          </View>
          {item.vibrationEnabled && (
            <View style={styles.detailItem}>
              <Ionicons name="phone-portrait-outline" size={16} color={theme.textSecondary} />
            </View>
          )}
        </View>
      </View>

      <TouchableOpacity
        style={[styles.repeatButton, { backgroundColor: item.color }]}
        onPress={() => handleRepeatTimer(item)}
      >
        <Ionicons name="reload" size={20} color="#FFFFFF" />
      </TouchableOpacity>
    </View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <View style={[styles.emptyIconContainer, { backgroundColor: theme.border }]}>
        <Ionicons name="time-outline" size={64} color={theme.textSecondary} />
      </View>
      <Text style={[styles.emptyTitle, { color: theme.text }]}>No hay historial</Text>
      <Text style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
        Los temporizadores completados aparecerán aquí
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      {history.length > 0 && (
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={[styles.clearButton, { backgroundColor: theme.error + '20' }]}
            onPress={handleClearHistory}
          >
            <Ionicons name="trash-outline" size={20} color={theme.error} />
            <Text style={[styles.clearButtonText, { color: theme.error }]}>Borrar Historial</Text>
          </TouchableOpacity>
        </View>
      )}

      <FlatList
        data={history}
        keyExtractor={(item) => item.id}
        renderItem={renderHistoryItem}
        contentContainerStyle={[styles.listContent, history.length === 0 && styles.emptyListContent]}
        ListHeaderComponent={history.length > 0 ? renderStatsCard : null}
        ListEmptyComponent={renderEmptyState}
      />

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
  headerActions: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    alignItems: 'flex-end',
  },
  clearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
  },
  clearButtonText: {
    ...typography.caption,
    fontWeight: '600',
  },
  listContent: {
    padding: spacing.lg,
    paddingTop: 0,
    paddingBottom: 150, // Espacio para el anuncio y el menú
  },
  emptyListContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  statsCard: {
    flexDirection: 'row',
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    ...typography.heading,
    marginTop: spacing.xs,
    marginBottom: 2,
  },
  statLabel: {
    ...typography.caption,
  },
  historyItem: {
    flexDirection: 'row',
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderLeftWidth: 4,
  },
  historyContent: {
    flex: 1,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  historyName: {
    ...typography.body,
    fontWeight: '600',
    flex: 1,
    marginRight: spacing.sm,
  },
  historyDate: {
    ...typography.caption,
  },
  historyDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  detailText: {
    ...typography.caption,
  },
  repeatButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: spacing.sm,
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
  },
  emptySubtitle: {
    ...typography.body,
    textAlign: 'center',
  },
  adBannerContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
});

export default HistoryScreen;
