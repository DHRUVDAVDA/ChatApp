import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { COLORS, RADII } from '../constants/theme';
import { QuotedReplyRef } from '../types/chat';

interface QuotedPreviewProps {
  reply: QuotedReplyRef;
  compact?: boolean;
}

export function QuotedPreview({ reply, compact = false }: QuotedPreviewProps) {
  return (
    <View style={[styles.container, compact && styles.compactContainer]}>
      <View style={styles.accentBar} />
      <View style={styles.content}>
        <Text style={styles.senderName} numberOfLines={1}>
          {reply.senderName}
        </Text>
        <Text style={styles.previewText} numberOfLines={compact ? 1 : 2}>
          {reply.previewText}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'stretch',
    backgroundColor: 'rgba(255, 255, 255, 0.72)',
    borderRadius: RADII.sm,
    paddingVertical: 6,
    paddingHorizontal: 8,
    marginBottom: 6,
  },
  compactContainer: {
    marginBottom: 0,
    backgroundColor: COLORS.surface,
    flex: 1,
  },
  accentBar: {
    width: 3,
    borderRadius: 2,
    backgroundColor: COLORS.accent,
    marginRight: 8,
  },
  content: {
    flex: 1,
  },
  senderName: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.accentText,
    marginBottom: 1,
  },
  previewText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 17,
  },
});
