import { AVATAR_COLORS } from '../constants/theme';
import { ChatMessage, GroupInfo, Member, MemberId } from '../types/chat';

export const CURRENT_USER_ID: MemberId = 'you';

export const GROUP_INFO: GroupInfo = {
  name: 'Saturday hike',
  emoji: '🥾',
  memberCount: 6,
};

export const MEMBERS: Record<MemberId, Member> = {
  mireille: {
    id: 'mireille',
    name: 'Mireille',
    initial: 'M',
    avatarColor: AVATAR_COLORS.mireille,
    roleLabel: 'Member',
  },
  jonah: {
    id: 'jonah',
    name: 'Jonah',
    initial: 'J',
    avatarColor: AVATAR_COLORS.jonah,
    roleLabel: 'Member',
  },
  tavi: {
    id: 'tavi',
    name: 'Tavi',
    initial: 'T',
    avatarColor: AVATAR_COLORS.tavi,
    roleLabel: 'Member',
  },
  bea: {
    id: 'bea',
    name: 'Bea',
    initial: 'B',
    avatarColor: AVATAR_COLORS.bea,
    roleLabel: 'Member',
  },
  sol: {
    id: 'sol',
    name: 'Sol',
    initial: 'S',
    avatarColor: AVATAR_COLORS.sol,
    roleLabel: 'Member',
  },
  you: {
    id: 'you',
    name: 'You',
    initial: 'Y',
    avatarColor: AVATAR_COLORS.you,
    roleLabel: 'Member',
    isCurrentUser: true,
  },
};

export const MEMBER_LIST: Member[] = [
  MEMBERS.mireille,
  MEMBERS.jonah,
  MEMBERS.tavi,
  MEMBERS.bea,
  MEMBERS.sol,
  MEMBERS.you,
];

export const DUMMY_LOCATIONS = [
  {
    id: 'loc-ridge',
    trailName: 'Ridge Loop',
    distanceLabel: '7.2 mi',
    elevationLabel: '1,420 ft gain',
  },
  {
    id: 'loc-pine',
    trailName: 'Pine Creek Trailhead',
    distanceLabel: '3.4 mi',
    elevationLabel: '480 ft gain',
  },
  {
    id: 'loc-summit',
    trailName: 'Summit Overlook',
    distanceLabel: '5.1 mi',
    elevationLabel: '1,100 ft gain',
  },
] as const;

export function createInitialMessages(): ChatMessage[] {
  return [
    {
      id: 'msg-mireille-1',
      kind: 'text',
      senderId: 'mireille',
      text: 'Trailhead parking fills by 8.',
      createdAt: '2026-12-19T06:40:00.000Z',
    },
    {
      id: 'msg-jonah-1',
      kind: 'text',
      senderId: 'jonah',
      text: 'Then early, I can drive 3 people',
      createdAt: '2026-12-19T06:42:00.000Z',
      replyTo: {
        messageId: 'msg-mireille-1',
        senderName: 'Mireille',
        previewText: 'Trailhead parking fills by 8.',
      },
    },
    {
      id: 'msg-tavi-1',
      kind: 'poll',
      senderId: 'tavi',
      createdAt: '2026-12-19T06:44:00.000Z',
      poll: {
        id: 'poll-start-time',
        question: 'Start time Saturday?',
        closesAtLabel: 'closes Fri 9:00 PM',
        isClosed: false,
        options: [
          {
            id: 'opt-730',
            label: '7:30 AM',
            voterIds: ['mireille', 'tavi', 'sol'],
          },
          {
            id: 'opt-900',
            label: '9:00 AM',
            voterIds: ['jonah', 'bea'],
          },
        ],
      },
    },
    {
      id: 'msg-bea-1',
      kind: 'route',
      senderId: 'bea',
      createdAt: '2026-12-19T06:46:00.000Z',
      route: {
        trailName: 'Ridge Loop',
        distanceLabel: '7.2 mi',
        elevationLabel: '1,420 ft gain',
      },
    },
    {
      id: 'msg-sol-1',
      kind: 'text',
      senderId: 'sol',
      text: 'Bringing extra water',
      createdAt: '2026-12-19T06:47:00.000Z',
    },
  ];
}
