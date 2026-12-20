import { BarChart2, CheckCircle2, Lock } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { COLORS, RADII } from '../constants/theme';
import { MEMBERS } from '../data/seedChat';
import { MemberId, PollData } from '../types/chat';
import { formatPollCloseLabel, isPollExpired } from '../utils/chatActions';

interface PollCardProps {
  poll: PollData;
  senderName: string;
  currentMemberId: MemberId;
  totalGroupMembers: number;
  nowMs?: number;
  onVote?: (pollId: string, optionId: string) => void;
  onToggleClosed?: (pollId: string) => void;
}

export function PollCard({
  poll,
  senderName,
  currentMemberId,
  totalGroupMembers,
  nowMs,
  onVote,
  onToggleClosed,
}: PollCardProps) {
  const isExpired = isPollExpired(poll, nowMs);
  const isEffectivelyClosed = poll.isClosed || isExpired;
  const uniqueVoterIds = new Set<MemberId>();
  poll.options.forEach((opt) => {
    opt.voterIds.forEach((id) => uniqueVoterIds.add(id));
  });
  const totalVotes = poll.options.reduce((sum, opt) => sum + opt.voterIds.length, 0);
  const selectedOption = poll.options.find((opt) => opt.voterIds.includes(currentMemberId));

  const closedAtTimeText =
    isExpired && poll.closesAt
      ? new Date(poll.closesAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
      : null;

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <View style={styles.headerLeft}>
          <BarChart2 size={14} color={COLORS.textSecondary} strokeWidth={2.2} />
          <Text style={styles.headerLabel}>Poll · {senderName}</Text>
        </View>

        {isExpired ? (
          <View style={[styles.statusPill, styles.statusPillClosed]}>
            <Lock size={11} color={COLORS.danger} />
            <Text style={[styles.statusText, styles.statusTextClosed]}>Closed</Text>
          </View>
        ) : onToggleClosed ? (
          <Pressable
            onPress={() => onToggleClosed(poll.id)}
            hitSlop={8}
            style={({ pressed }) => [
              styles.statusPill,
              poll.isClosed && styles.statusPillClosed,
              pressed && { opacity: 0.75 },
            ]}
          >
            {poll.isClosed ? <Lock size={11} color={COLORS.danger} /> : null}
            <Text style={[styles.statusText, poll.isClosed && styles.statusTextClosed]}>
              {poll.isClosed ? 'Closed · Reopen' : 'Open'}
            </Text>
          </Pressable>
        ) : null}
      </View>

      <Text style={styles.question}>{poll.question}</Text>

      <View style={styles.optionsList}>
        {poll.options.map((option) => {
          const voteCount = option.voterIds.length;
          const ratio = totalVotes > 0 ? voteCount / totalVotes : 0;
          const isSelected = option.voterIds.includes(currentMemberId);
          const visibleDots = option.voterIds.slice(0, 4);

          return (
            <Pressable
              key={option.id}
              disabled={isEffectivelyClosed || !onVote}
              onPress={() => onVote?.(poll.id, option.id)}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected, disabled: isEffectivelyClosed }}
              style={({ pressed }) => [
                styles.optionBox,
                isSelected && styles.optionBoxSelected,
                isEffectivelyClosed && (isSelected ? styles.optionBoxSelectedClosed : styles.optionBoxClosed),
                pressed && !isEffectivelyClosed && { opacity: 0.85 },
              ]}
            >
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${Math.round(ratio * 100)}%`,
                    backgroundColor: isSelected ? COLORS.accentSoft : '#E9ECEF',
                  },
                ]}
              />

              <View style={styles.optionContent}>
                <View style={styles.optionLeft}>
                  <Text style={[styles.optionLabel, isSelected && styles.optionLabelSelected]}>
                    {option.label}
                  </Text>
                  {isSelected ? (
                    <CheckCircle2
                      size={15}
                      color={COLORS.accent}
                      strokeWidth={2.2}
                      style={styles.checkIcon}
                    />
                  ) : null}
                </View>

                <View style={styles.optionRight}>
                  <View style={styles.voterDots}>
                    {visibleDots.map((voterId) => (
                      <View
                        key={voterId}
                        style={[
                          styles.voterDot,
                          { backgroundColor: MEMBERS[voterId]?.avatarColor ?? COLORS.accent },
                        ]}
                      />
                    ))}
                  </View>
                  <Text style={[styles.voteCount, isSelected && styles.voteCountSelected]}>
                    {voteCount} {voteCount === 1 ? 'vote' : 'votes'}
                  </Text>
                </View>
              </View>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.footer}>
        <Text
          style={[
            styles.myVoteText,
            isEffectivelyClosed && !selectedOption && styles.myVoteTextClosed,
          ]}
        >
          {selectedOption
            ? `You voted for ${selectedOption.label}`
            : isEffectivelyClosed
              ? 'Poll closed without your vote'
              : 'Tap an option to vote'}
        </Text>
        <Text style={styles.footerMeta}>
          {uniqueVoterIds.size} of {totalGroupMembers} voted ·{' '}
          {isExpired
            ? closedAtTimeText
              ? `Poll closed at ${closedAtTimeText}`
              : 'Poll closed'
            : poll.isClosed
              ? 'Poll closed'
              : poll.closesAt
                ? formatPollCloseLabel(poll.closesAt, nowMs)
                : poll.closesAtLabel}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 2,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  headerLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADII.pill,
    backgroundColor: '#E8ECEF',
  },
  statusPillClosed: {
    backgroundColor: '#FBEAEA',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  statusTextClosed: {
    color: COLORS.danger,
  },
  question: {
    fontSize: 15.5,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 10,
  },
  optionsList: {
    gap: 8,
  },
  optionBox: {
    position: 'relative',
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
    minHeight: 42,
    justifyContent: 'center',
  },
  optionBoxSelected: {
    borderColor: COLORS.accentBorder,
  },
  optionBoxClosed: {
    backgroundColor: '#F5F6F8',
    opacity: 0.72,
  },
  optionBoxSelectedClosed: {
    opacity: 0.88,
  },
  progressFill: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
  },
  optionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  optionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
  },
  optionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  optionLabelSelected: {
    color: COLORS.accentText,
  },
  checkIcon: {
    marginLeft: 6,
  },
  optionRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginLeft: 8,
  },
  voterDots: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  voterDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#FFFFFF',
  },
  voteCount: {
    fontSize: 12.5,
    fontWeight: '600',
    color: COLORS.textSecondary,
    minWidth: 48,
    textAlign: 'right',
  },
  voteCountSelected: {
    color: COLORS.accentText,
  },
  footer: {
    marginTop: 10,
    gap: 2,
  },
  myVoteText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: COLORS.accentText,
  },
  myVoteTextClosed: {
    color: COLORS.textSecondary,
  },
  footerMeta: {
    fontSize: 11.5,
    color: COLORS.textSecondary,
  },
});
