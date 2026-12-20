import { MessageSquarePlus } from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import { AppState, FlatList, KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AttachmentModal } from '../components/AttachmentModal';
import { ChatHeader } from '../components/ChatHeader';
import { GroupInfoModal } from '../components/GroupInfoModal';
import { MessageComposer } from '../components/MessageComposer';
import { MessageItem } from '../components/MessageItem';
import { TypingIndicator } from '../components/TypingIndicator';
import { COLORS, SPACING } from '../constants/theme';
import { useChat } from '../context/ChatContext';
import { CURRENT_USER_ID, DUMMY_LOCATIONS, GROUP_INFO, MEMBERS } from '../data/seedChat';
import { ChatMessage, QuotedReplyRef } from '../types/chat';
import {
  applyPollVote,
  buildReplyPreview,
  createOutgoingTextMessage,
  createPollMessage,
  createRouteMessage,
  togglePollClosedState,
} from '../utils/chatActions';

const TYPING_INDICATOR_DURATION_MS = 2000;

export default function ChatScreen() {
  const activeMemberId = CURRENT_USER_ID;
  const activeMember = MEMBERS[activeMemberId];

  const listRef = useRef<FlatList<ChatMessage>>(null);
  const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const shouldScrollToEndRef = useRef(false);
  const scrollToBottomTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { messages, setMessages, resetMessages } = useChat();
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [draft, setDraft] = useState('');
  const [replyingTo, setReplyingTo] = useState<QuotedReplyRef | null>(null);
  const [isInfoOpen, setIsInfoOpen] = useState(false);
  const [isAttachmentOpen, setIsAttachmentOpen] = useState(false);
  const [isTypingVisible, setIsTypingVisible] = useState(true);

  const typerName = isTypingVisible ? 'Jonah' : null;

  useEffect(() => {
    typingTimerRef.current = setTimeout(() => {
      setIsTypingVisible(false);
    }, TYPING_INDICATOR_DURATION_MS);

    return () => {
      if (typingTimerRef.current) {
        clearTimeout(typingTimerRef.current);
      }
      if (scrollToBottomTimerRef.current) {
        clearTimeout(scrollToBottomTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        setNowMs(Date.now());
      }
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    let nextExpiryMs: number | null = null;
    for (const msg of messages) {
      if (msg.kind !== 'poll' || msg.poll.isClosed || !msg.poll.closesAt) {
        continue;
      }
      const closesAtMs = Date.parse(msg.poll.closesAt);
      if (Number.isFinite(closesAtMs) && closesAtMs > nowMs) {
        if (nextExpiryMs === null || closesAtMs < nextExpiryMs) {
          nextExpiryMs = closesAtMs;
        }
      }
    }

    if (nextExpiryMs === null) {
      return undefined;
    }

    const delayMs = Math.min(Math.max(0, nextExpiryMs - nowMs) + 50, 2_147_483_647);
    const timer = setTimeout(() => {
      setNowMs(Date.now());
    }, delayMs);

    return () => clearTimeout(timer);
  }, [messages, nowMs]);

  const scrollToLatest = () => {
    shouldScrollToEndRef.current = true;
    if (scrollToBottomTimerRef.current) {
      clearTimeout(scrollToBottomTimerRef.current);
    }
    requestAnimationFrame(() => {
      listRef.current?.scrollToEnd({ animated: true });
    });
    scrollToBottomTimerRef.current = setTimeout(() => {
      if (shouldScrollToEndRef.current) {
        shouldScrollToEndRef.current = false;
        listRef.current?.scrollToEnd({ animated: true });
      }
    }, 120);
  };

  const handleSend = () => {
    const newMessage = createOutgoingTextMessage(activeMemberId, draft, replyingTo);
    if (!newMessage) {
      return;
    }

    setMessages((prev) => [...prev, newMessage]);
    setDraft('');
    setReplyingTo(null);
    scrollToLatest();
  };

  const handleCreatePoll = (question: string, options: string[], closesAt?: string) => {
    const pollMessage = createPollMessage(activeMemberId, question, options, closesAt);
    if (!pollMessage) {
      return;
    }

    setMessages((prev) => [...prev, pollMessage]);
    scrollToLatest();
  };

  const handleShareDummyLocation = () => {
    const existingRoutes = messages.filter((item) => item.kind === 'route').length;
    const preset = DUMMY_LOCATIONS[existingRoutes % DUMMY_LOCATIONS.length];
    const routeMessage = createRouteMessage(
      activeMemberId,
      preset.trailName,
      preset.distanceLabel,
      preset.elevationLabel
    );
    if (!routeMessage) {
      return;
    }

    setMessages((prev) => [...prev, routeMessage]);
    scrollToLatest();
  };

  const handleSelectReply = (message: ChatMessage) => {
    setReplyingTo(buildReplyPreview(message));
  };

  const handlePressQuote = (targetMessageId: string) => {
    const targetIndex = messages.findIndex((item) => item.id === targetMessageId);
    if (targetIndex >= 0) {
      listRef.current?.scrollToIndex({ index: targetIndex, animated: true, viewPosition: 0.35 });
    }
  };

  const handleVote = (pollId: string, optionId: string) => {
    setMessages((prev) => applyPollVote(prev, pollId, optionId, activeMemberId));
  };

  const handleTogglePollClosed = (pollId: string) => {
    setMessages((prev) => togglePollClosedState(prev, pollId));
  };

  const triggerTypingSimulation = () => {
    if (typingTimerRef.current) {
      clearTimeout(typingTimerRef.current);
    }
    setIsTypingVisible(true);
    typingTimerRef.current = setTimeout(() => {
      setIsTypingVisible(false);
    }, TYPING_INDICATOR_DURATION_MS);
  };

  const handleResetDemoData = () => {
    resetMessages();
    setDraft('');
    setReplyingTo(null);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <ChatHeader group={GROUP_INFO} onPressInfo={() => setIsInfoOpen(true)} />

      <KeyboardAvoidingView
        style={styles.keyboardArea}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[
            styles.listContent,
            messages.length === 0 && styles.emptyListContent,
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          onContentSizeChange={() => {
            if (shouldScrollToEndRef.current) {
              listRef.current?.scrollToEnd({ animated: true });
            }
          }}
          onScrollToIndexFailed={() => {
            listRef.current?.scrollToEnd({ animated: true });
          }}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <View style={styles.emptyIconCircle}>
                <MessageSquarePlus size={24} color={COLORS.accent} />
              </View>
              <Text style={styles.emptyTitle}>No messages yet</Text>
              <Text style={styles.emptySubtitle}>
                Type a message below, or tap + to create a poll or share a dummy location.
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <MessageItem
              message={item}
              currentMemberId={activeMemberId}
              nowMs={nowMs}
              onReply={handleSelectReply}
              onPressQuote={handlePressQuote}
              onVote={handleVote}
              onTogglePollClosed={handleTogglePollClosed}
            />
          )}
        />

        <TypingIndicator typerName={typerName} />

        <MessageComposer
          value={draft}
          onChangeText={setDraft}
          onSend={handleSend}
          onPressPlus={() => setIsAttachmentOpen(true)}
          onPressSimulateTyping={triggerTypingSimulation}
          replyingTo={replyingTo}
          onCancelReply={() => setReplyingTo(null)}
        />
      </KeyboardAvoidingView>

      <AttachmentModal
        visible={isAttachmentOpen}
        senderName={activeMember.name}
        onClose={() => setIsAttachmentOpen(false)}
        onCreatePoll={handleCreatePoll}
        onShareDummyLocation={handleShareDummyLocation}
      />

      <GroupInfoModal
        visible={isInfoOpen}
        activeMember={activeMember}
        onClose={() => setIsInfoOpen(false)}
        onResetDemoData={handleResetDemoData}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  keyboardArea: {
    flex: 1,
  },
  listContent: {
    paddingTop: 14,
    paddingBottom: 4,
  },
  emptyListContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  emptyState: {
    alignItems: 'center',
    paddingHorizontal: SPACING.xl * 1.5,
    paddingVertical: 32,
  },
  emptyIconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: COLORS.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 13.5,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 19,
  },
});
