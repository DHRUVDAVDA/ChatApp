import DateTimePicker, {
  DateTimePickerAndroid,
  DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { BarChart2, ChevronLeft, Clock, MapPin, Plus, Trash2, X } from 'lucide-react-native';
import React, { useState } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { COLORS, RADII, SPACING } from '../constants/theme';
import { formatPollCloseLabel, resolveNextTimeOccurrence } from '../utils/chatActions';

type ModalMode = 'menu' | 'poll';

function formatHtmlTimeValue(date: Date): string {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

interface AttachmentModalProps {
  visible: boolean;
  senderName: string;
  onClose: () => void;
  onCreatePoll: (question: string, options: string[], closesAt?: string) => void;
  onShareDummyLocation: () => void;
}

export function AttachmentModal({
  visible,
  senderName,
  onClose,
  onCreatePoll,
  onShareDummyLocation,
}: AttachmentModalProps) {
  const insets = useSafeAreaInsets();
  const [mode, setMode] = useState<ModalMode>('menu');
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState(['', '']);
  const [selectedCloseDate, setSelectedCloseDate] = useState<Date | null>(null);
  const [closePreviewLabel, setClosePreviewLabel] = useState<string | null>(null);
  const [isIosPickerOpen, setIsIosPickerOpen] = useState(false);

  const resetAndClose = () => {
    setMode('menu');
    setQuestion('');
    setOptions(['', '']);
    setSelectedCloseDate(null);
    setClosePreviewLabel(null);
    setIsIosPickerOpen(false);
    onClose();
  };

  const handleAddOption = () => {
    if (options.length < 4) {
      setOptions((prev) => [...prev, '']);
    }
  };

  const handleOptionChange = (index: number, value: string) => {
    setOptions((prev) => prev.map((item, idx) => (idx === index ? value : item)));
  };

  const handleRemoveOption = (index: number) => {
    if (options.length <= 2) return;
    setOptions((prev) => prev.filter((_, idx) => idx !== index));
  };

  const canSubmitPoll =
    question.trim().length > 0 && options.filter((opt) => opt.trim().length > 0).length >= 2;

  const handleSubmitPoll = () => {
    if (!canSubmitPoll) return;

    const closesAt = selectedCloseDate
      ? resolveNextTimeOccurrence(selectedCloseDate, Date.now()).toISOString()
      : undefined;

    onCreatePoll(question, options, closesAt);
    resetAndClose();
  };

  const handleQuickDummyLocation = () => {
    onShareDummyLocation();
    resetAndClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={resetAndClose}
    >
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <Pressable style={styles.backdropTap} onPress={resetAndClose} />

        <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom + 18, 26) }]}>
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              {mode === 'poll' ? (
                <Pressable
                  onPress={() => setMode('menu')}
                  hitSlop={10}
                  style={({ pressed }) => [styles.iconBtn, pressed && { opacity: 0.65 }]}
                >
                  <ChevronLeft size={20} color={COLORS.textPrimary} />
                </Pressable>
              ) : null}
              <View>
                <Text style={styles.title}>
                  {mode === 'menu' ? 'Share to chat' : 'Create a poll'}
                </Text>
                <Text style={styles.subtitle}>Posting as {senderName}</Text>
              </View>
            </View>

            <Pressable
              onPress={resetAndClose}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Close"
              style={({ pressed }) => [styles.iconBtn, pressed && { opacity: 0.65 }]}
            >
              <X size={18} color={COLORS.textSecondary} />
            </Pressable>
          </View>

          {mode === 'menu' ? (
            <View style={styles.menuList}>
              <Pressable
                onPress={() => setMode('poll')}
                style={({ pressed }) => [styles.menuCard, pressed && styles.menuCardPressed]}
              >
                <View style={[styles.menuIconBox, { backgroundColor: COLORS.accentSoft }]}>
                  <BarChart2 size={20} color={COLORS.accent} />
                </View>
                <View style={styles.menuTextCol}>
                  <Text style={styles.menuTitle}>Create Poll</Text>
                  <Text style={styles.menuDesc}>Ask the group a question with options</Text>
                </View>
              </Pressable>

              <Pressable
                onPress={handleQuickDummyLocation}
                style={({ pressed }) => [styles.menuCard, pressed && styles.menuCardPressed]}
              >
                <View style={[styles.menuIconBox, { backgroundColor: '#EAF2E8' }]}>
                  <MapPin size={20} color="#4B8B4E" />
                </View>
                <View style={styles.menuTextCol}>
                  <Text style={styles.menuTitle}>Share Dummy Location</Text>
                  <Text style={styles.menuDesc}>Send an offline trail location immediately</Text>
                </View>
              </Pressable>
            </View>
          ) : (
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <Text style={styles.fieldLabel}>Question</Text>
              <TextInput
                value={question}
                onChangeText={setQuestion}
                placeholder="e.g. Start time Saturday?"
                placeholderTextColor={COLORS.textMuted}
                style={styles.input}
                maxLength={120}
              />

              <Text style={styles.fieldLabel}>Options</Text>
              <View style={styles.optionsCol}>
                {options.map((opt, index) => (
                  <View key={index} style={styles.optionInputRow}>
                    <TextInput
                      value={opt}
                      onChangeText={(text) => handleOptionChange(index, text)}
                      placeholder={`Option ${index + 1}`}
                      placeholderTextColor={COLORS.textMuted}
                      style={[styles.input, styles.optionInput]}
                      maxLength={60}
                    />
                    {options.length > 2 ? (
                      <Pressable
                        onPress={() => handleRemoveOption(index)}
                        hitSlop={8}
                        style={styles.removeOptBtn}
                      >
                        <Trash2 size={16} color={COLORS.danger} />
                      </Pressable>
                    ) : null}
                  </View>
                ))}
              </View>

              {options.length < 4 ? (
                <Pressable
                  onPress={handleAddOption}
                  style={({ pressed }) => [styles.addOptionBtn, pressed && { opacity: 0.7 }]}
                >
                  <Plus size={15} color={COLORS.accent} />
                  <Text style={styles.addOptionText}>Add option</Text>
                </Pressable>
              ) : null}

              <Text style={styles.fieldLabel}>Close time (optional)</Text>
              {Platform.OS === 'web' ? (
                <View style={styles.timePickerRow}>
                  <View style={styles.timePickerLeft}>
                    <View style={styles.timeIconBox}>
                      <Clock size={16} color={selectedCloseDate ? COLORS.accent : COLORS.textSecondary} />
                    </View>
                    <View style={styles.timeTextCol}>
                      <Text style={styles.timeTitle}>
                        {closePreviewLabel ? `Poll ${closePreviewLabel}` : 'Set close time'}
                      </Text>
                      {React.createElement('input', {
                        type: 'time',
                        value: selectedCloseDate ? formatHtmlTimeValue(selectedCloseDate) : '',
                        onChange: (event: { target: { value: string } }) => {
                          const raw = event.target.value;
                          if (!raw) {
                            setSelectedCloseDate(null);
                            setClosePreviewLabel(null);
                            return;
                          }
                          const [hourStr, minuteStr] = raw.split(':');
                          const hour = Number.parseInt(hourStr, 10);
                          const minute = Number.parseInt(minuteStr, 10);
                          if (Number.isFinite(hour) && Number.isFinite(minute)) {
                            const nowMs = Date.now();
                            const picked = new Date(nowMs);
                            picked.setHours(hour, minute, 0, 0);
                            const resolved = resolveNextTimeOccurrence(picked, nowMs);
                            setSelectedCloseDate(resolved);
                            setClosePreviewLabel(formatPollCloseLabel(resolved.toISOString(), nowMs));
                          }
                        },
                        style: {
                          marginTop: 4,
                          fontSize: 13,
                          border: 'none',
                          background: 'transparent',
                          color: COLORS.textPrimary,
                          outline: 'none',
                        },
                      })}
                    </View>
                  </View>
                  {selectedCloseDate ? (
                    <Pressable
                      onPress={() => {
                        setSelectedCloseDate(null);
                        setClosePreviewLabel(null);
                      }}
                      hitSlop={8}
                      accessibilityRole="button"
                      accessibilityLabel="Clear close time"
                      style={({ pressed }) => [styles.clearTimeBtn, pressed && { opacity: 0.65 }]}
                    >
                      <X size={15} color={COLORS.textSecondary} />
                    </Pressable>
                  ) : null}
                </View>
              ) : (
                <View>
                  <View style={[styles.timePickerRow, selectedCloseDate && styles.timePickerRowActive]}>
                    <Pressable
                      onPress={() => {
                        Keyboard.dismiss();
                        const nowMs = Date.now();
                        const initialDate =
                          selectedCloseDate ?? new Date(nowMs + 15 * 60_000);

                        if (Platform.OS === 'android') {
                          DateTimePickerAndroid.open({
                            value: initialDate,
                            mode: 'time',
                            is24Hour: false,
                            onChange: (event: DateTimePickerEvent, date?: Date) => {
                              if (event.type === 'set' && date) {
                                const currentNow = Date.now();
                                const resolved = resolveNextTimeOccurrence(date, currentNow);
                                setSelectedCloseDate(resolved);
                                setClosePreviewLabel(
                                  formatPollCloseLabel(resolved.toISOString(), currentNow)
                                );
                              }
                            },
                          });
                        } else {
                          if (!selectedCloseDate) {
                            const resolved = resolveNextTimeOccurrence(initialDate, nowMs);
                            setSelectedCloseDate(resolved);
                            setClosePreviewLabel(
                              formatPollCloseLabel(resolved.toISOString(), nowMs)
                            );
                          }
                          setIsIosPickerOpen((prev) => !prev);
                        }
                      }}
                      accessibilityRole="button"
                      accessibilityLabel="Set poll close time"
                      style={({ pressed }) => [styles.timePickerTap, pressed && { opacity: 0.75 }]}
                    >
                      <View style={styles.timePickerLeft}>
                        <View
                          style={[
                            styles.timeIconBox,
                            selectedCloseDate && styles.timeIconBoxActive,
                          ]}
                        >
                          <Clock
                            size={16}
                            color={selectedCloseDate ? COLORS.accent : COLORS.textSecondary}
                          />
                        </View>
                        <View style={styles.timeTextCol}>
                          <Text
                            style={[
                              styles.timeTitle,
                              selectedCloseDate && styles.timeTitleActive,
                            ]}
                          >
                            {closePreviewLabel ? `Poll ${closePreviewLabel}` : 'Set close time'}
                          </Text>
                          <Text style={styles.timeSubtitle}>
                            {selectedCloseDate
                              ? 'Tap to change time'
                              : 'Tap to open time picker'}
                          </Text>
                        </View>
                      </View>
                    </Pressable>

                    {selectedCloseDate ? (
                      <Pressable
                        onPress={() => {
                          setSelectedCloseDate(null);
                          setClosePreviewLabel(null);
                          setIsIosPickerOpen(false);
                        }}
                        hitSlop={8}
                        accessibilityRole="button"
                        accessibilityLabel="Clear close time"
                        style={({ pressed }) => [styles.clearTimeBtn, pressed && { opacity: 0.65 }]}
                      >
                        <X size={15} color={COLORS.textSecondary} />
                      </Pressable>
                    ) : null}
                  </View>

                  {Platform.OS === 'ios' && isIosPickerOpen && selectedCloseDate ? (
                    <View style={styles.iosPickerCard}>
                      <View style={styles.iosPickerHeader}>
                        <Text style={styles.iosPickerTitle}>Pick close time</Text>
                        <Pressable
                          onPress={() => setIsIosPickerOpen(false)}
                          hitSlop={8}
                          style={({ pressed }) => [pressed && { opacity: 0.65 }]}
                        >
                          <Text style={styles.iosPickerDone}>Done</Text>
                        </Pressable>
                      </View>
                      <DateTimePicker
                        value={selectedCloseDate}
                        mode="time"
                        display="spinner"
                        themeVariant="light"
                        accentColor={COLORS.accent}
                        onChange={(_event: DateTimePickerEvent, date?: Date) => {
                          if (date) {
                            const currentNow = Date.now();
                            const resolved = resolveNextTimeOccurrence(date, currentNow);
                            setSelectedCloseDate(resolved);
                            setClosePreviewLabel(
                              formatPollCloseLabel(resolved.toISOString(), currentNow)
                            );
                          }
                        }}
                      />
                    </View>
                  ) : null}
                </View>
              )}

              <Pressable
                onPress={handleSubmitPoll}
                disabled={!canSubmitPoll}
                style={({ pressed }) => [
                  styles.primaryBtn,
                  !canSubmitPoll && styles.primaryBtnDisabled,
                  pressed && canSubmitPoll && { opacity: 0.9 },
                ]}
              >
                <Text style={styles.primaryBtnText}>Post Poll</Text>
              </Pressable>
            </ScrollView>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(18, 22, 28, 0.42)',
  },
  backdropTap: {
    flex: 1,
  },
  sheet: {
    backgroundColor: COLORS.background,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    paddingBottom: 26,
    maxHeight: '80%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  subtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  menuList: {
    gap: 10,
  },
  menuCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    padding: 14,
  },
  menuCardPressed: {
    backgroundColor: COLORS.surfacePressed,
  },
  menuIconBox: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  menuTextCol: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  menuDesc: {
    fontSize: 12.5,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginBottom: 6,
    marginTop: 6,
  },
  input: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 14.5,
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  optionsCol: {
    gap: 2,
  },
  optionInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  optionInput: {
    flex: 1,
  },
  removeOptBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#FBEAEA',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  addOptionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 4,
    marginBottom: 10,
  },
  addOptionText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: COLORS.accent,
  },
  timePickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 8,
  },
  timePickerRowActive: {
    backgroundColor: COLORS.accentSoft,
    borderColor: COLORS.accentBorder,
  },
  timePickerTap: {
    flex: 1,
  },
  timePickerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  timeIconBox: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeIconBoxActive: {
    backgroundColor: '#FFFFFF',
  },
  timeTextCol: {
    flex: 1,
  },
  timeTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  timeTitleActive: {
    color: COLORS.accentText,
  },
  timeSubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  clearTimeBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  iosPickerCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    marginBottom: 8,
    overflow: 'hidden',
  },
  iosPickerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.divider,
  },
  iosPickerTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  iosPickerDone: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.accent,
  },
  primaryBtn: {
    backgroundColor: COLORS.accent,
    borderRadius: RADII.pill,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  primaryBtnDisabled: {
    opacity: 0.45,
  },
  primaryBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
