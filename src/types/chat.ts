export type MemberId = 'mireille' | 'jonah' | 'tavi' | 'bea' | 'sol' | 'you';

export interface Member {
  id: MemberId;
  name: string;
  initial: string;
  avatarColor: string;
  roleLabel: string;
  isCurrentUser?: boolean;
}

export interface QuotedReplyRef {
  messageId: string;
  senderName: string;
  previewText: string;
}

export interface PollOption {
  id: string;
  label: string;
  /** IDs of members who voted for this option (excluding or including 'you') */
  voterIds: MemberId[];
}

export interface PollData {
  id: string;
  question: string;
  options: PollOption[];
  closesAtLabel: string;
  closesAt?: string;
  isClosed: boolean;
}

export interface RoutePreviewData {
  trailName: string;
  distanceLabel: string;
  elevationLabel?: string;
}

interface BaseMessage {
  id: string;
  senderId: MemberId;
  createdAt: string;
  replyTo?: QuotedReplyRef;
}

export interface TextMessage extends BaseMessage {
  kind: 'text';
  text: string;
}

export interface PollMessage extends BaseMessage {
  kind: 'poll';
  poll: PollData;
}

export interface RouteMessage extends BaseMessage {
  kind: 'route';
  route: RoutePreviewData;
}

export type ChatMessage = TextMessage | PollMessage | RouteMessage;

export interface GroupInfo {
  name: string;
  emoji: string;
  memberCount: number;
}

export interface PersistedChatState {
  version: number;
  messages: ChatMessage[];
}
