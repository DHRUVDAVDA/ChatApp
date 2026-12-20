import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

import { MEMBERS, createInitialMessages } from '../data/seedChat';
import { ChatMessage } from '../types/chat';

interface ChatContextValue {
  messages: ChatMessage[];
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  resetMessages: () => void;
  isHydrated: boolean;
}

const ChatContext = createContext<ChatContextValue | null>(null);

function isValidStoredMessage(item: unknown): item is ChatMessage {
  if (!item || typeof item !== 'object') {
    return false;
  }
  const candidate = item as Partial<ChatMessage>;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.senderId === 'string' &&
    candidate.senderId in MEMBERS &&
    typeof candidate.createdAt === 'string' &&
    (candidate.kind === 'text' || candidate.kind === 'poll' || candidate.kind === 'route')
  );
}

function parseStoredMessages(raw: string | null): ChatMessage[] | null {
  if (!raw) {
    return null;
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return null;
    }
    return parsed.filter(isValidStoredMessage);
  } catch {
    return null;
  }
}

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const [messages, setMessages] = useState<ChatMessage[]>(() => createInitialMessages());
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    let isMounted = true;

    AsyncStorage.getItem('chat_messages')
      .then((raw) => {
        if (!isMounted) return;
        const storedMessages = parseStoredMessages(raw);
        if (storedMessages && storedMessages.length > 0) {
          setMessages(storedMessages);
        }
      })
      .catch(() => {
        // Keep initial messages if AsyncStorage is unavailable.
      })
      .finally(() => {
        if (isMounted) {
          setIsHydrated(true);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!isHydrated) {
      return;
    }

    AsyncStorage.setItem('chat_messages', JSON.stringify(messages)).catch(() => {
      // Ignore persistence write failures in demo mode.
    });
  }, [messages, isHydrated]);

  const resetMessages = useCallback(() => {
    setMessages(createInitialMessages());
  }, []);

  return (
    <ChatContext.Provider value={{ messages, setMessages, resetMessages, isHydrated }}>
      {children}
    </ChatContext.Provider>
  );
}

export function useChat(): ChatContextValue {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
}
