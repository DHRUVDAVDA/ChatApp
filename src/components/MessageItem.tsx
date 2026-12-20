import { CornerUpLeft } from 'lucide-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import { Animated, PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';

import { COLORS, RADII } from '../constants/theme';
import { GROUP_INFO, MEMBERS } from '../data/seedChat';
import { ChatMessage, MemberId } from '../types/chat';
import { Avatar } from './Avatar';
import { PollCard } from './PollCard';
import { QuotedPreview } from './QuotedPreview';
import { RoutePreviewCard } from './RoutePreviewCard';

interface MessageItemProps {
  message: ChatMessage;
  currentMemberId: MemberId;
  nowMs?: number;
  onReply?: (message: ChatMessage) => void;
  onPressQuote?: (messageId: string) => void;
  onVote?: (pollId: string, optionId: string) => void;
  onTogglePollClosed?: (pollId: string) => void;
}

const REPLY_TRIGGER_DISTANCE = 48;
const MAX_SWIPE_DISTANCE = 68;

export function MessageItem({
  message,
  currentMemberId,
  nowMs,
  onReply,
  onPressQuote,
  onVote,
  onTogglePollClosed,
}: MessageItemProps) {
  const sender = MEMBERS[message.senderId];
  const isOwnMessage = message.senderId === currentMemberId;

  const [translateX] = useState(() => new Animated.Value(0));

  useEffect(() => {
    translateX.setValue(0);
  }, [message.id, translateX]);

  const panResponder = useMemo(() => {
    const resetSwipe = () => {
      Animated.spring(translateX, {
        toValue: 0,
        useNativeDriver: true,
        tension: 130,
        friction: 14,
      }).start();
    };

    const shouldStartHorizontalSwipe = (dx: number, dy: number) => {
      const directionalDx = isOwnMessage ? -dx : dx;
      return Boolean(onReply) && directionalDx > 8 && Math.abs(dx) > Math.abs(dy) * 1.4;
    };

    return PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onStartShouldSetPanResponderCapture: () => false,
      onMoveShouldSetPanResponder: (_evt, gestureState) =>
        shouldStartHorizontalSwipe(gestureState.dx, gestureState.dy),
      onMoveShouldSetPanResponderCapture: (_evt, gestureState) =>
        shouldStartHorizontalSwipe(gestureState.dx, gestureState.dy),
      onPanResponderTerminationRequest: () => false,
      onPanResponderMove: (_evt, gestureState) => {
        const rawDirectionalDx = Math.max(0, isOwnMessage ? -gestureState.dx : gestureState.dx);
        const dampedDx =
          rawDirectionalDx <= REPLY_TRIGGER_DISTANCE
            ? rawDirectionalDx
            : REPLY_TRIGGER_DISTANCE + (rawDirectionalDx - REPLY_TRIGGER_DISTANCE) * 0.35;
        const clamped = Math.min(dampedDx, MAX_SWIPE_DISTANCE);
        translateX.setValue(isOwnMessage ? -clamped : clamped);
      },
      onPanResponderRelease: (_evt, gestureState) => {
        const finalDirectionalDx = isOwnMessage ? -gestureState.dx : gestureState.dx;
        const didTrigger = finalDirectionalDx >= REPLY_TRIGGER_DISTANCE;
        resetSwipe();
        if (didTrigger) {
          onReply?.(message);
        }
      },
      onPanResponderTerminate: () => {
        resetSwipe();
      },
    });
  }, [isOwnMessage, message, onReply, translateX]);

  const replyIndicatorOpacity = translateX.interpolate(
    isOwnMessage
      ? {
          inputRange: [-REPLY_TRIGGER_DISTANCE, -30, -8],
          outputRange: [1, 0.75, 0],
          extrapolate: 'clamp',
        }
      : {
          inputRange: [8, 30, REPLY_TRIGGER_DISTANCE],
          outputRange: [0, 0.75, 1],
          extrapolate: 'clamp',
        }
  );

  const replyIndicatorScale = translateX.interpolate(
    isOwnMessage
      ? {
          inputRange: [-MAX_SWIPE_DISTANCE, -REPLY_TRIGGER_DISTANCE, -8],
          outputRange: [1.14, 1.06, 0.65],
          extrapolate: 'clamp',
        }
      : {
          inputRange: [8, REPLY_TRIGGER_DISTANCE, MAX_SWIPE_DISTANCE],
          outputRange: [0.65, 1.06, 1.14],
          extrapolate: 'clamp',
        }
  );

  const readyOverlayOpacity = translateX.interpolate(
    isOwnMessage
      ? {
          inputRange: [-REPLY_TRIGGER_DISTANCE, -(REPLY_TRIGGER_DISTANCE - 4)],
          outputRange: [1, 0],
          extrapolate: 'clamp',
        }
      : {
          inputRange: [REPLY_TRIGGER_DISTANCE - 4, REPLY_TRIGGER_DISTANCE],
          outputRange: [0, 1],
          extrapolate: 'clamp',
        }
  );

  const renderBody = () => {
    switch (message.kind) {
      case 'text':
        return <Text style={styles.messageText}>{message.text}</Text>;
      case 'poll':
        return (
          <PollCard
            poll={message.poll}
            senderName={sender.name}
            currentMemberId={currentMemberId}
            totalGroupMembers={GROUP_INFO.memberCount}
            nowMs={nowMs}
            onVote={onVote}
            onToggleClosed={onTogglePollClosed}
          />
        );
      case 'route':
        return <RoutePreviewCard route={message.route} />;
    }
  };

  return (
    <View style={styles.swipeContainer}>
      {onReply ? (
        <View
          style={[
            styles.replyIndicatorWrap,
            isOwnMessage ? styles.replyIndicatorRight : styles.replyIndicatorLeft,
          ]}
          pointerEvents="none"
        >
          <Animated.View
            style={[
              styles.replyIndicatorBadge,
              {
                opacity: replyIndicatorOpacity,
                transform: [{ scale: replyIndicatorScale }],
              },
            ]}
          >
            <CornerUpLeft size={15} color={COLORS.textSecondary} strokeWidth={2.2} />
            <Animated.View
              style={[styles.replyIndicatorBadgeReady, { opacity: readyOverlayOpacity }]}
            >
              <CornerUpLeft size={15} color="#FFFFFF" strokeWidth={2.2} />
            </Animated.View>
          </Animated.View>
        </View>
      ) : null}

      <Animated.View
        {...panResponder.panHandlers}
        style={[styles.row, isOwnMessage && styles.ownRow, { transform: [{ translateX }] }]}
      >
        {!isOwnMessage ? (
          <View style={styles.avatarColumn}>
            <Avatar initial={sender.initial} color={sender.avatarColor} size={32} />
          </View>
        ) : null}

        <Pressable
          onLongPress={() => onReply?.(message)}
          delayLongPress={260}
          style={({ pressed }) => [
            styles.bubble,
            message.kind === 'poll' && styles.wideBubble,
            message.kind === 'route' && styles.wideBubble,
            isOwnMessage && styles.ownBubble,
            pressed && onReply && styles.bubblePressed,
          ]}
        >
          {message.kind !== 'poll' ? (
            <View style={styles.senderRow}>
              <Text style={styles.senderName}>{isOwnMessage ? `${sender.name} (You)` : sender.name}</Text>
              {onReply && !isOwnMessage ? (
                <Pressable
                  onPress={() => onReply(message)}
                  hitSlop={10}
                  accessibilityRole="button"
                  accessibilityLabel={`Reply to ${sender.name}`}
                  style={({ pressed }) => [styles.replyTrigger, pressed && { opacity: 0.6 }]}
                >
                  <CornerUpLeft size={13} color={COLORS.textMuted} strokeWidth={2} />
                </Pressable>
              ) : null}
            </View>
          ) : null}

          {message.replyTo ? (
            <Pressable
              onPress={() => onPressQuote?.(message.replyTo!.messageId)}
              disabled={!onPressQuote}
              style={({ pressed }) => [pressed && { opacity: 0.75 }]}
            >
              <QuotedPreview reply={message.replyTo} />
            </Pressable>
          ) : null}

          {renderBody()}
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  swipeContainer: {
    position: 'relative',
    justifyContent: 'center',
  },
  replyIndicatorWrap: {
    position: 'absolute',
    top: 0,
    bottom: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  replyIndicatorLeft: {
    left: 16,
  },
  replyIndicatorRight: {
    right: 16,
  },
  replyIndicatorBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  replyIndicatorBadgeReady: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 14,
    marginBottom: 12,
  },
  ownRow: {
    justifyContent: 'flex-end',
  },
  avatarColumn: {
    marginRight: 10,
    paddingBottom: 2,
  },
  bubble: {
    maxWidth: '82%',
    backgroundColor: COLORS.surface,
    borderRadius: RADII.bubble,
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: COLORS.surfaceBorder,
  },
  wideBubble: {
    width: '82%',
  },
  ownBubble: {
    backgroundColor: COLORS.outgoingBubble,
    borderColor: COLORS.outgoingBorder,
  },
  bubblePressed: {
    opacity: 0.92,
  },
  senderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 3,
    gap: 12,
  },
  senderName: {
    fontSize: 12.5,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  replyTrigger: {
    padding: 2,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 20,
    color: COLORS.textPrimary,
  },
});
