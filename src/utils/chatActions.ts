import { MEMBERS } from '../data/seedChat';
import {
  ChatMessage,
  MemberId,
  PollData,
  PollMessage,
  QuotedReplyRef,
  RouteMessage,
  TextMessage,
} from '../types/chat';

export function buildReplyPreview(message: ChatMessage): QuotedReplyRef {
  const senderName = MEMBERS[message.senderId].name;

  switch (message.kind) {
    case 'text':
      return {
        messageId: message.id,
        senderName,
        previewText: message.text,
      };
    case 'poll':
      return {
        messageId: message.id,
        senderName,
        previewText: `Poll: ${message.poll.question}`,
      };
    case 'route':
      return {
        messageId: message.id,
        senderName,
        previewText: `${message.route.trailName} · ${message.route.distanceLabel}`,
      };
  }
}

export function createOutgoingTextMessage(
  senderId: MemberId,
  rawText: string,
  replyTo: QuotedReplyRef | null
): TextMessage | null {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return null;
  }

  return {
    id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    kind: 'text',
    senderId,
    text: trimmed,
    createdAt: new Date().toISOString(),
    ...(replyTo ? { replyTo } : {}),
  };
}

export function isPollExpired(poll: PollData, nowMs = Date.now()): boolean {
  if (!poll.closesAt) {
    return false;
  }
  const closesAtMs = Date.parse(poll.closesAt);
  return Number.isFinite(closesAtMs) && nowMs >= closesAtMs;
}

export function isPollEffectivelyClosed(poll: PollData, nowMs = Date.now()): boolean {
  return poll.isClosed || isPollExpired(poll, nowMs);
}

export function formatPollCloseLabel(closesAtIso?: string, nowMs = Date.now()): string {
  if (!closesAtIso) {
    return 'No close time';
  }

  const closesAtDate = new Date(closesAtIso);
  if (Number.isNaN(closesAtDate.getTime())) {
    return 'No close time';
  }

  const timeText = closesAtDate.toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  });

  const nowDate = new Date(nowMs);
  const sameDay =
    closesAtDate.getFullYear() === nowDate.getFullYear() &&
    closesAtDate.getMonth() === nowDate.getMonth() &&
    closesAtDate.getDate() === nowDate.getDate();

  if (sameDay) {
    return `closes ${timeText}`;
  }

  const tomorrow = new Date(nowDate);
  tomorrow.setDate(nowDate.getDate() + 1);
  const isTomorrow =
    closesAtDate.getFullYear() === tomorrow.getFullYear() &&
    closesAtDate.getMonth() === tomorrow.getMonth() &&
    closesAtDate.getDate() === tomorrow.getDate();

  if (isTomorrow) {
    return `closes Tomorrow, ${timeText}`;
  }

  const dateText = closesAtDate.toLocaleDateString([], {
    month: 'short',
    day: 'numeric',
  });
  return `closes ${dateText}, ${timeText}`;
}

export function resolveNextTimeOccurrence(pickedDate: Date, nowMs = Date.now()): Date {
  const target = new Date(nowMs);
  target.setHours(pickedDate.getHours(), pickedDate.getMinutes(), 0, 0);
  if (target.getTime() <= nowMs) {
    target.setDate(target.getDate() + 1);
  }
  return target;
}

export function applyPollVote(
  messages: ChatMessage[],
  pollId: string,
  optionId: string,
  voterId: MemberId
): ChatMessage[] {
  const nowMs = Date.now();
  return messages.map((message) => {
    if (
      message.kind !== 'poll' ||
      message.poll.id !== pollId ||
      isPollEffectivelyClosed(message.poll, nowMs)
    ) {
      return message;
    }

    const updatedOptions = message.poll.options.map((option) => {
      const withoutVoter = option.voterIds.filter((id) => id !== voterId);
      if (option.id === optionId) {
        return {
          ...option,
          voterIds: [...withoutVoter, voterId],
        };
      }
      return {
        ...option,
        voterIds: withoutVoter,
      };
    });

    return {
      ...message,
      poll: {
        ...message.poll,
        options: updatedOptions,
      },
    };
  });
}

export function togglePollClosedState(messages: ChatMessage[], pollId: string): ChatMessage[] {
  const nowMs = Date.now();
  return messages.map((message) => {
    if (message.kind !== 'poll' || message.poll.id !== pollId || isPollExpired(message.poll, nowMs)) {
      return message;
    }

    return {
      ...message,
      poll: {
        ...message.poll,
        isClosed: !message.poll.isClosed,
      },
    };
  });
}

export function createPollMessage(
  senderId: MemberId,
  rawQuestion: string,
  rawOptions: string[],
  closesAt?: string
): PollMessage | null {
  const question = rawQuestion.trim();
  const cleanOptions = rawOptions.map((opt) => opt.trim()).filter((opt) => opt.length > 0);

  if (!question || cleanOptions.length < 2) {
    return null;
  }

  const timestamp = Date.now();
  const pollId = `poll-${timestamp}-${Math.random().toString(36).slice(2, 6)}`;
  const validClosesAt =
    closesAt && Number.isFinite(Date.parse(closesAt)) ? closesAt : undefined;

  return {
    id: `msg-${timestamp}-${Math.random().toString(36).slice(2, 7)}`,
    kind: 'poll',
    senderId,
    createdAt: new Date(timestamp).toISOString(),
    poll: {
      id: pollId,
      question,
      closesAtLabel: formatPollCloseLabel(validClosesAt, timestamp),
      ...(validClosesAt ? { closesAt: validClosesAt } : {}),
      isClosed: false,
      options: cleanOptions.map((label, index) => ({
        id: `${pollId}-opt-${index}`,
        label,
        voterIds: [],
      })),
    },
  };
}

export function createRouteMessage(
  senderId: MemberId,
  rawTrailName: string,
  rawDistanceLabel: string,
  elevationLabel?: string
): RouteMessage | null {
  const trailName = rawTrailName.trim();
  const distanceLabel = rawDistanceLabel.trim();

  if (!trailName || !distanceLabel) {
    return null;
  }

  return {
    id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    kind: 'route',
    senderId,
    createdAt: new Date().toISOString(),
    route: {
      trailName,
      distanceLabel,
      ...(elevationLabel?.trim() ? { elevationLabel: elevationLabel.trim() } : {}),
    },
  };
}
