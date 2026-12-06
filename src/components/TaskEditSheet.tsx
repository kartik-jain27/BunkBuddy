import { useEffect, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import type { TaskPatch } from '../db/repo/tasks';
import { readDateInput } from '../lib/input';
import { normalizeTitle, type Task } from '../lib/tasks';
import { useTheme } from '../theme/ThemeProvider';
import { BottomSheet } from './BottomSheet';
import { Button } from './Button';
import { DateInput } from './DateInput';
import { useSnackbar } from './Snackbar';
import { SubjectDropdown } from './SubjectDropdown';

interface TaskEditSheetProps {
  task: Task | null;
  subjects: ReadonlyArray<{ id: string; name: string }>;
  onClose: () => void;
  onSave: (id: string, patch: TaskPatch) => Promise<void>;
  onDelete: (task: Task) => void;
}

export function TaskEditSheet({ task, subjects, onClose, onSave, onDelete }: TaskEditSheetProps) {
  const { colors, spacing, radii, fontSize, fontWeight } = useTheme();
  const { show } = useSnackbar();
  const [title, setTitle] = useState('');
  const [dateText, setDateText] = useState('');
  const [subjectId, setSubjectId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!task) return;
    setTitle(task.title);
    setDateText(task.dueDate ?? '');
    setSubjectId(task.subjectId);
  }, [task]);

  const submit = async () => {
    if (!task) return;
    const cleanTitle = normalizeTitle(title);
    if (cleanTitle === null) {
      show({ message: 'A task needs a title.' });
      return;
    }
    const dueDate = dateText === '' ? null : readDateInput(dateText);
    if (dateText !== '' && dueDate === null) {
      show({ message: 'Enter the date as YYYY-MM-DD, or clear it.' });
      return;
    }
    setSaving(true);
    try {
      await onSave(task.id, { title: cleanTitle, dueDate, subjectId });
      onClose();
    } catch {
      show({ message: "Couldn't save. Try again." });
    } finally {
      setSaving(false);
    }
  };

  const label = (text: string) => <Text style={{ color: colors.textMuted, fontSize: fontSize.sm, fontWeight: fontWeight.semibold, marginTop: spacing.md, marginBottom: spacing.xs }}>{text}</Text>;

  return (
    <BottomSheet visible={task !== null} onClose={onClose} title="Edit task">
      {task ? (
        <View>
          {label('Task')}
          <TextInput value={title} onChangeText={setTitle} maxLength={200} multiline placeholderTextColor={colors.textMuted} style={{ color: colors.text, backgroundColor: colors.surfaceMuted, borderColor: colors.border, borderRadius: radii.md, borderWidth: 1, minHeight: 48, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, fontSize: fontSize.md }} />
          {label('Due date (optional)')}
          <DateInput value={dateText} onChangeText={setDateText} invalid={dateText.length === 10 && readDateInput(dateText) === null} />
          {label('Subject (optional)')}
          <SubjectDropdown subjects={subjects} selectedId={subjectId} onSelect={setSubjectId} />
          <Button label="Save" onPress={submit} loading={saving} style={{ marginTop: spacing.xl }} />
          <Pressable accessibilityRole="button" onPress={() => { onClose(); onDelete(task); }} style={{ minHeight: 48, alignItems: 'center', justifyContent: 'center', marginTop: spacing.sm }}>
            <Text style={{ color: colors.danger, fontSize: fontSize.md, fontWeight: fontWeight.bold }}>Delete task</Text>
          </Pressable>
        </View>
      ) : null}
    </BottomSheet>
  );
}
