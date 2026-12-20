import { Ellipsis, Plus, Send, X } from 'lucide-react-native';
import React, { useEffect, useRef } from 'react';
import { Pressable, StyleSheet, TextInput, TextInputInstance, View } from 'react-native';

import { COLORS, SPACING } from '../constants/theme';
import { QuotedReplyRef } from '../types/chat';
import { QuotedPreview } from './QuotedPreview';

interface MessageComposerProps {
  value: string;
  onChangeText: (text: string) => void;
  onSend: () => void;
  onPressPlus?: () => void;
  onPressSimulateTyping?: () => void;
  replyingTo: QuotedReplyRef | null;
  onCancelReply: () => void;
}

export function MessageComposer({
  value,
  onChangeText,
  onSend,
  onPressPlus,
  onPressSimulateTyping,
  replyingTo,
  onCancelReply,
}: MessageComposerProps) {
  const hasText = value.trim().length > 0;
  const inputRef = useRef<TextInputInstance>(null);

  useEffect(() => {
    if (replyingTo) {
      inputRef.current?.focus();
    }
  }, [replyingTo]);

  return (
    <View style={styles.wrapper}>
      {replyingTo ? (
        <View style={styles.replyBanner}>
          <QuotedPreview reply={replyingTo} compact />
          <Pressable
            onPress={onCancelReply}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Cancel reply"
            style={({ pressed }) => [styles.cancelReplyBtn, pressed && { opacity: 0.6 }]}
          >
            <X size={16} color={COLORS.textSecondary} />
          </Pressable>
        </View>
      ) : null}

      <View style={styles.bar}>
        <Pressable
          onPress={onPressPlus}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Quick actions"
          style={({ pressed }) => [styles.sideButton, pressed && styles.sideButtonPressed]}
        >
          <Plus size={22} color={COLORS.textSecondary} strokeWidth={2.1} />
        </Pressable>

        <View style={styles.inputPill}>
          <TextInput
            ref={inputRef}
            value={value}
            onChangeText={onChangeText}
            placeholder="Message"
            placeholderTextColor={COLORS.textMuted}
            style={styles.input}
            multiline
            maxLength={500}
            returnKeyType="send"
            blurOnSubmit={false}
            onSubmitEditing={() => {
              if (hasText) {
                onSend();
              }
            }}
          />

          {hasText ? (
            <Pressable
              onPress={onSend}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Send message"
              style={({ pressed }) => [styles.sendButton, pressed && { opacity: 0.8 }]}
            >
              <Send size={16} color="#FFFFFF" strokeWidth={2.2} />
            </Pressable>
          ) : (
            <Pressable
              onPress={onPressSimulateTyping}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Simulate typing"
              style={({ pressed }) => [styles.typingTriggerButton, pressed && { opacity: 0.6 }]}
            >
              <Ellipsis size={19} color={COLORS.textSecondary} strokeWidth={2.1} />
            </Pressable>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: COLORS.background,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: COLORS.divider,
    paddingHorizontal: SPACING.md,
    paddingTop: 8,
    paddingBottom: 10,
  },
  replyBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  cancelReplyBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  sideButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sideButtonPressed: {
    backgroundColor: COLORS.surface,
  },
  inputPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: COLORS.composerBg,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: COLORS.composerBorder,
    paddingLeft: 14,
    paddingRight: 6,
    paddingVertical: 5,
    minHeight: 40,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: COLORS.textPrimary,
    maxHeight: 100,
    paddingTop: 4,
    paddingBottom: 4,
  },
  typingTriggerButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.sendActive,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
