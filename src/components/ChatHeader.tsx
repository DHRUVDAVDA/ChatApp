import { ChevronLeft, Info } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { COLORS, SPACING } from '../constants/theme';
import { GroupInfo } from '../types/chat';

interface ChatHeaderProps {
  group: GroupInfo;
  onBack?: () => void;
  onPressInfo: () => void;
}

export function ChatHeader({ group, onBack, onPressInfo }: ChatHeaderProps) {
  return (
    <View style={styles.container}>
      <View style={styles.leftSection}>
        <Pressable
          onPress={onBack}
          disabled={!onBack}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Back"
          style={({ pressed }) => [styles.iconButton, onBack && pressed && styles.pressed]}
        >
          <ChevronLeft size={24} color={COLORS.textPrimary} strokeWidth={2.2} />
        </Pressable>

        <View style={styles.groupBadge}>
          <Text style={styles.groupBadgeEmoji}>{group.emoji}</Text>
        </View>

        <View style={styles.titleBlock}>
          <Text style={styles.groupName} numberOfLines={1}>
            {group.name} {group.emoji}
          </Text>
          <Text style={styles.subtitle} numberOfLines={1}>
            {group.memberCount} members
          </Text>
        </View>
      </View>

      <View style={styles.rightActions}>
        <Pressable
          onPress={onPressInfo}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Group info and demo settings"
          style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}
        >
          <Info size={21} color={COLORS.textPrimary} strokeWidth={1.9} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
    backgroundColor: COLORS.background,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.divider,
  },
  leftSection: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: SPACING.sm,
  },
  iconButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 4,
  },
  groupBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#EFE6DA',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  groupBadgeEmoji: {
    fontSize: 18,
  },
  titleBlock: {
    flex: 1,
  },
  groupName: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    letterSpacing: -0.2,
  },
  subtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    backgroundColor: COLORS.surface,
  },
});
