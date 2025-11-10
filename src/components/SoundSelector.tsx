import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Modal } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { spacing, borderRadius, typography } from '../constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { AVAILABLE_SOUNDS } from '../constants';
import { soundService } from '../services/soundPlayer';
import { adsManager } from '../services/adsManager';
import { storageService } from '../services/storage';

interface SoundSelectorProps {
  selectedSoundId: string;
  onSelect: (soundId: string) => void;
}

export const SoundSelector: React.FC<SoundSelectorProps> = ({ selectedSoundId, onSelect }) => {
  const { theme } = useTheme();
  const [modalVisible, setModalVisible] = useState(false);
  const [unlockedPremium, setUnlockedPremium] = useState(false);

  React.useEffect(() => {
    checkPremiumStatus();
  }, []);

  const checkPremiumStatus = async () => {
    const status = await storageService.getRewardedAdStatus();
    setUnlockedPremium(status);
  };

  const selectedSound = AVAILABLE_SOUNDS.find((s) => s.id === selectedSoundId);

  const handleSoundSelect = async (soundId: string) => {
    const sound = AVAILABLE_SOUNDS.find((s) => s.id === soundId);
    if (!sound) return;

    if (sound.isPremium && !unlockedPremium) {
      // Show rewarded ad
      const success = await adsManager.showRewardedAd();
      if (success) {
        setUnlockedPremium(true);
        onSelect(soundId);
        setModalVisible(false);
      }
    } else {
      onSelect(soundId);
      setModalVisible(false);
    }
  };

  const handlePreview = async (soundId: string) => {
    await soundService.previewSound(soundId);
  };

  return (
    <View>
      <TouchableOpacity
        style={[styles.selector, { backgroundColor: theme.card, borderColor: theme.border }, theme.shadow]}
        onPress={() => setModalVisible(true)}
      >
        <View style={styles.selectorContent}>
          <Ionicons name="musical-notes" size={24} color={theme.primary} />
          <View style={styles.selectorTextContainer}>
            <Text style={[styles.selectorLabel, { color: theme.textSecondary }]}>Sonido de alarma</Text>
            <Text style={[styles.selectorValue, { color: theme.text }]}>{selectedSound?.name || 'Seleccionar'}</Text>
          </View>
        </View>
        <Ionicons name="chevron-forward" size={24} color={theme.textSecondary} />
      </TouchableOpacity>

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.card }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.text }]}>Seleccionar Sonido</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={28} color={theme.text} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.soundList}>
              {AVAILABLE_SOUNDS.map((sound) => {
                const isSelected = sound.id === selectedSoundId;
                const isLocked = sound.isPremium && !unlockedPremium;

                return (
                  <View key={sound.id} style={styles.soundItem}>
                    <TouchableOpacity
                      style={[
                        styles.soundButton,
                        { backgroundColor: isSelected ? theme.primary : 'transparent' },
                      ]}
                      onPress={() => handleSoundSelect(sound.id)}
                      disabled={isLocked}
                    >
                      <View style={styles.soundInfo}>
                        <Text
                          style={[
                            styles.soundName,
                            {
                              color: isSelected ? (theme.primary === '#1A1A1A' ? '#FFFFFF' : theme.card) : theme.text,
                            },
                          ]}
                        >
                          {sound.name}
                        </Text>
                        {isLocked && (
                          <View style={styles.premiumBadge}>
                            <Ionicons name="lock-closed" size={14} color="#FFD700" />
                            <Text style={styles.premiumText}>Premium</Text>
                          </View>
                        )}
                      </View>
                      {isSelected && (
                        <Ionicons
                          name="checkmark-circle"
                          size={24}
                          color={theme.primary === '#1A1A1A' ? '#FFFFFF' : theme.card}
                        />
                      )}
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.previewButton, { borderColor: theme.border }]}
                      onPress={() => handlePreview(sound.id)}
                    >
                      <Ionicons name="play" size={20} color={theme.primary} />
                    </TouchableOpacity>
                  </View>
                );
              })}
            </ScrollView>

            {!unlockedPremium && (
              <View style={[styles.premiumNotice, { backgroundColor: theme.background }]}>
                <Ionicons name="star" size={20} color="#FFD700" />
                <Text style={[styles.premiumNoticeText, { color: theme.text }]}>
                  Mira un anuncio para desbloquear sonidos premium
                </Text>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  selector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
  },
  selectorContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  selectorTextContainer: {
    marginLeft: spacing.md,
    flex: 1,
  },
  selectorLabel: {
    ...typography.caption,
    marginBottom: 2,
  },
  selectorValue: {
    ...typography.body,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    paddingTop: spacing.lg,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  modalTitle: {
    ...typography.heading,
  },
  soundList: {
    paddingHorizontal: spacing.lg,
  },
  soundItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  soundButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
    borderRadius: borderRadius.md,
  },
  soundInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  soundName: {
    ...typography.body,
    fontWeight: '500',
  },
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255, 215, 0, 0.1)',
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: borderRadius.sm,
  },
  premiumText: {
    ...typography.small,
    color: '#FFD700',
    fontWeight: '600',
  },
  previewButton: {
    padding: spacing.sm,
    borderRadius: borderRadius.md,
    borderWidth: 1,
  },
  premiumNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    margin: spacing.lg,
    borderRadius: borderRadius.md,
  },
  premiumNoticeText: {
    ...typography.caption,
    flex: 1,
  },
});
