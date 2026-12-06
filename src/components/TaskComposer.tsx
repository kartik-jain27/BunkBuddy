import { useRef, useState, type ComponentRef } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { addDays } from '../lib/dates';
import { readDateInput } from '../lib/input';
import { dueLabel } from '../lib/taskLabels';
import { useTheme } from '../theme/ThemeProvider';
import { DateInput } from './DateInput';
import { ArrowUpIcon } from './ArrowUpIcon';
import { SubjectDropdown } from './SubjectDropdown';

interface TaskComposerProps {
  subjects: ReadonlyArray<{ id: string; name: string }>;
  todayKey: string;
  /** Subject a new task starts with (the selected tab). */
  initialSubjectId?: string | null;
  /** Resolves true when the task was saved. */
  onAdd: (title: string, dueDate: string | null, subjectId: string | null) => Promise<boolean>;
  onClose: () => void;
}

/**
 * Docked above the keyboard. Stays open and focused after every task so many
 * can be typed back-to-back; the chosen date and subject stay for the next one.
 */
export function TaskComposer({ subjects, todayKey, initialSubjectId = null, onAdd, onClose }: TaskComposerProps) {
  const { colors, spacing, radii, fontSize, fontWeight, layout } = useTheme();
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const [text, setText] = useState('');
  const [dueDate, setDueDate] = useState<string | null>(null);
  const [subjectId, setSubjectId] = useState<string | null>(initialSubjectId);
  const [panel, setPanel] = useState<'none' | 'date'>('none');
  const [dateText, setDateText] = useState('');

  const submit = async () => {
    const saved = await onAdd(text, dueDate, subjectId);
    if (saved) setText('');
    inputRef.current?.focus();
  };

  const pickDate = (key: string | null) => {
    setDueDate(key);
    setDateText(key ?? '');
  };

  const onDateText = (value: string) => {
    setDateText(value);
    const key = readDateInput(value);
    if (key) setDueDate(key);
  };

  const tomorrow = addDays(todayKey, 1);
  const customDue = dueDate && dueDate !== todayKey && dueDate !== tomorrow ? dueLabel(dueDate, todayKey).text : null;
  const canSend = text.trim().length > 0;

  const chip = (label: string, active: boolean, onPress: () => void) => (
    <Pressable key={label} accessibilityRole="button" accessibilityState={{ selected: active }} onPress={onPress} style={[styles.chip, { backgroundColor: active ? colors.primary : colors.surfaceMuted, borderColor: active ? colors.primary : colors.border, borderRadius: radii.full, paddingHorizontal: spacing.md }]}>
      <Text numberOfLines={1} style={{ color: active ? colors.onPrimary : colors.textMuted, fontSize: fontSize.sm, fontWeight: fontWeight.semibold }}>{label}</Text>
    </Pressable>
  );

  return (
    <View style={[styles.bar, { backgroundColor: colors.surface, borderTopColor: colors.border, padding: spacing.md, rowGap: spacing.sm }]}>
      <View style={[styles.inputRow, { columnGap: spacing.sm }]}>
        <TextInput
          ref={inputRef}
          autoFocus
          value={text}
          onChangeText={setText}
          onSubmitEditing={submit}
          returnKeyType="send"
          blurOnSubmit={false}
          maxLength={200}
          placeholder="What do you need to do?"
          placeholderTextColor={colors.textMuted}
          style={{ flex: 1, color: colors.text, backgroundColor: colors.surfaceMuted, borderColor: colors.border, borderRadius: radii.full, borderWidth: 1, minHeight: layout.minTouchTarget, paddingHorizontal: spacing.lg, fontSize: fontSize.md }}
        />
        <Pressable accessibilityRole="button" accessibilityLabel="Add task" onPress={submit} style={[styles.send, { backgroundColor: canSend ? colors.primary : colors.surfaceMuted, borderRadius: radii.full }]}>
          <ArrowUpIcon color={canSend ? colors.onPrimary : colors.textMuted} />
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={onClose} style={styles.close}>
          <Text style={{ color: colors.textMuted, fontSize: fontSize.xl }}>✕</Text>
        </Pressable>
      </View>

      <View style={[styles.chips, { columnGap: spacing.sm }]}>
        {chip('Today', dueDate === todayKey, () => pickDate(dueDate === todayKey ? null : todayKey))}
        {chip('Tomorrow', dueDate === tomorrow, () => pickDate(dueDate === tomorrow ? null : tomorrow))}
        {chip(customDue ?? 'Pick date', customDue !== null || panel === 'date', () => setPanel(panel === 'date' ? 'none' : 'date'))}
      </View>

      {panel === 'date' ? <DateInput value={dateText} onChangeText={onDateText} invalid={dateText.length === 10 && readDateInput(dateText) === null} autoFocus /> : null}
      <SubjectDropdown subjects={subjects} selectedId={subjectId} onSelect={setSubjectId} />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { borderTopWidth: 1 },
  inputRow: { flexDirection: 'row', alignItems: 'center' },
  send: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  close: { width: 36, height: 48, alignItems: 'center', justifyContent: 'center' },
  chips: { flexDirection: 'row', alignItems: 'center' },
  chip: { minHeight: 36, justifyContent: 'center', borderWidth: 1, maxWidth: 150 },
});
