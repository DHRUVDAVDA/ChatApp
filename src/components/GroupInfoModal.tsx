import { RotateCcw, X } from 'lucide-react-native';
import React from 'react';
import { Alert, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { COLORS, RADII, SPACING } from '../constants/theme';
import { GROUP_INFO, MEMBER_LIST } from '../data/seedChat';
import { Member } from '../types/chat';
import { Avatar } from './Avatar';

interface GroupInfoModalProps {
  visible: boolean;
  activeMember: Member;
  onClose: () => void;
  onResetDemoData: () => void;
}

export function GroupInfoModal({
  visible,
  activeMember,
  onClose,
  onResetDemoData,
}: GroupInfoModalProps) {
  const insets = useSafeAreaInsets();

  const handleConfirmReset = () => {
    Alert.alert(
      'Reset demo data',
      'Restore the original sample messages, route preview, and poll votes?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            onResetDemoData();
            onClose();
          },
        },
      ]
    );
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      <Pressable
        style={[
          styles.backdrop,
          { paddingTop: Math.max(insets.top, 20), paddingBottom: Math.max(insets.bottom, 20) },
        ]}
        onPress={onClose}
      >
        <Pressable style={styles.sheet} onPress={() => {}}>
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>
                {GROUP_INFO.name} {GROUP_INFO.emoji}
              </Text>
              <Text style={styles.subtitle}>{GROUP_INFO.memberCount} members</Text>
            </View>
            <Pressable
              onPress={onClose}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Close group info"
              style={({ pressed }) => [styles.closeBtn, pressed && { opacity: 0.65 }]}
            >
              <X size={18} color={COLORS.textSecondary} />
            </Pressable>
          </View>

          <Text style={styles.sectionLabel}>Members</Text>
          <View style={styles.membersWrap}>
            {MEMBER_LIST.map((member) => {
              const isActive = member.id === activeMember.id;
              return (
                <View key={member.id} style={[styles.memberChip, isActive && styles.memberChipActive]}>
                  <Avatar initial={member.initial} color={member.avatarColor} size={22} />
                  <Text style={[styles.memberChipText, isActive && styles.memberChipTextActive]}>
                    {member.name}
                  </Text>
                </View>
              );
            })}
          </View>

          <Pressable
            onPress={handleConfirmReset}
            accessibilityRole="button"
            accessibilityLabel="Reset demo data"
            style={({ pressed }) => [styles.resetBtn, pressed && styles.resetBtnPressed]}
          >
            <RotateCcw size={16} color={COLORS.danger} />
            <Text style={styles.resetText}>Reset demo data</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(18, 22, 28, 0.4)',
    justifyContent: 'center',
    paddingHorizontal: SPACING.xl,
  },
  sheet: {
    backgroundColor: COLORS.background,
    borderRadius: 18,
    padding: SPACING.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  subtitle: {
    fontSize: 12.5,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  closeBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
    marginTop: 4,
  },
  membersWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  memberChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.surface,
    borderRadius: RADII.pill,
    paddingVertical: 5,
    paddingHorizontal: 9,
  },
  memberChipActive: {
    backgroundColor: COLORS.accentSoft,
  },
  memberChipText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  memberChipTextActive: {
    color: COLORS.accentText,
  },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FBEAEA',
    borderRadius: RADII.md,
    paddingVertical: 11,
    paddingHorizontal: 12,
  },
  resetBtnPressed: {
    opacity: 0.8,
  },
  resetText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.danger,
  },
});
