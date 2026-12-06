import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';

import type { SubjectWithCounts } from '../db/types';
import { openingForVisibleCounts } from '../lib/subjects';
import { useTheme } from '../theme/ThemeProvider';
import { BottomSheet } from './BottomSheet';
import { Button } from './Button';
import { NumberField } from './NumberField';
import { useSnackbar } from './Snackbar';

interface EditCountsSheetProps {
  subject: SubjectWithCounts | null;
  onClose: () => void;
  onSave: (subject: SubjectWithCounts, initialPresent: number, initialTotal: number) => Promise<void>;
}

export function EditCountsSheet({ subject, onClose, onSave }: EditCountsSheetProps) {
  const { colors, spacing, fontSize, lineHeight } = useTheme();
  const { show } = useSnackbar();
  const [present, setPresent] = useState('');
  const [total, setTotal] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (subject) {
      setPresent(String(subject.present));
      setTotal(String(subject.total));
    }
  }, [subject]);

  const submit = async () => {
    if (!subject) return;
    const result = openingForVisibleCounts({ presentText: present, totalText: total, current: subject });
    if (!result.ok) {
      show({ message: result.error });
      return;
    }
    setSaving(true);
    try {
      await onSave(subject, result.initialPresent, result.initialTotal);
      onClose();
    } catch {
      show({ message: "Couldn't save. Try again." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <BottomSheet visible={subject !== null} onClose={onClose} title={subject ? `Edit ${subject.name}` : ''}>
      <Text style={{ color: colors.textMuted, fontSize: fontSize.md, lineHeight: lineHeight.md }}>
        Set the numbers you want to see. Classes you mark later keep adding to them.
      </Text>
      <View style={{ flexDirection: 'row', columnGap: spacing.md, marginTop: spacing.md }}>
        <NumberField label="Attended" value={present} onChangeText={setPresent} />
        <NumberField label="Occurred" value={total} onChangeText={setTotal} />
      </View>
      <Button label="Save" onPress={submit} loading={saving} style={{ marginTop: spacing.xl }} />
    </BottomSheet>
  );
}
