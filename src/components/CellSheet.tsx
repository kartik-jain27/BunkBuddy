import { Pressable, ScrollView, Text, View } from 'react-native';

import type { CellState } from '../lib/layout';
import { useTheme } from '../theme/ThemeProvider';
import { BottomSheet } from './BottomSheet';

export interface CellTarget {
  blockId: string;
  weekday: number;
  weekdayLabel: string;
  cell: CellState;
}

interface CellSheetProps {
  target: CellTarget | null;
  subjects: ReadonlyArray<{ id: string; name: string }>;
  onClose: () => void;
  onPick: (subjectId: string) => void;
  onFree: () => void;
  onClear: () => void;
}

/** What goes in one block on one day: a subject, a free lecture, or nothing. */
export function CellSheet({ target, subjects, onClose, onPick, onFree, onClear }: CellSheetProps) {
  const { colors, spacing, fontSize, fontWeight } = useTheme();
  const currentId = target?.cell.type === 'subject' ? target.cell.slot.subjectId : null;
  const isFree = target?.cell.type === 'free';
  const filled = target !== null && target.cell.type !== 'empty';

  const row = (key: string, label: string, active: boolean, onPress: () => void, muted = false) => (
    <Pressable key={key} accessibilityRole="button" accessibilityState={{ selected: active }} onPress={onPress} style={({ pressed }) => ({ minHeight: 48, flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.sm, borderRadius: 12, backgroundColor: pressed || active ? colors.primarySoft : 'transparent' })}>
      <Text numberOfLines={1} style={{ flex: 1, color: muted ? colors.textMuted : colors.text, fontSize: fontSize.md, fontWeight: active ? fontWeight.bold : fontWeight.regular }}>{label}</Text>
      {active ? <Text style={{ color: colors.primary, fontSize: fontSize.md, fontWeight: fontWeight.bold }}>✓</Text> : null}
    </Pressable>
  );

  return (
    <BottomSheet visible={target !== null} onClose={onClose} title={target ? `${target.weekdayLabel} · pick a subject` : undefined}>
      <View>
        {subjects.length === 0 ? <Text style={{ color: colors.textMuted, fontSize: fontSize.sm, marginBottom: spacing.sm }}>Add a subject on the Today tab first.</Text> : null}
        <ScrollView style={{ maxHeight: 260 }} keyboardShouldPersistTaps="handled" nestedScrollEnabled>
          {subjects.map((s) => row(s.id, s.name, s.id === currentId, () => onPick(s.id)))}
        </ScrollView>
        <View style={{ height: 1, backgroundColor: colors.border, marginVertical: spacing.sm }} />
        {row('free', 'Free lecture', isFree, onFree)}
        {filled ? row('clear', 'Clear this block', false, onClear, true) : null}
      </View>
    </BottomSheet>
  );
}
