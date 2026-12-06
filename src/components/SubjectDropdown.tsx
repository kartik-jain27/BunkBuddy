import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';

interface SubjectDropdownProps {
  subjects: ReadonlyArray<{ id: string; name: string }>;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}

const ROW_HEIGHT = 44;
const VISIBLE_ROWS = 3;

/** A select box: rounded-rectangle trigger with a chevron, bordered list of options below it. */
export function SubjectDropdown({ subjects, selectedId, onSelect }: SubjectDropdownProps) {
  const { colors, spacing, radii, fontSize, fontWeight } = useTheme();
  const [open, setOpen] = useState(false);
  const selected = subjects.find((s) => s.id === selectedId) ?? null;

  if (subjects.length === 0) {
    return <Text style={{ color: colors.textMuted, fontSize: fontSize.sm }}>Add a subject on Today to link tasks to it.</Text>;
  }

  const choose = (id: string | null) => {
    onSelect(id);
    setOpen(false);
  };

  const option = (key: string, label: string, id: string | null, last: boolean) => {
    const active = id === selectedId;
    return (
      <Pressable key={key} accessibilityRole="button" accessibilityState={{ selected: active }} onPress={() => choose(id)} style={({ pressed }) => [styles.option, { height: ROW_HEIGHT, paddingHorizontal: spacing.md, borderBottomWidth: last ? 0 : StyleSheet.hairlineWidth, borderBottomColor: colors.border, backgroundColor: pressed || active ? colors.primarySoft : 'transparent' }]}>
        <Text numberOfLines={1} style={{ flex: 1, color: id === null ? colors.textMuted : colors.text, fontSize: fontSize.md, fontWeight: active ? fontWeight.bold : fontWeight.regular }}>{label}</Text>
        {active ? <Text style={{ color: colors.primary, fontSize: fontSize.md, fontWeight: fontWeight.bold }}>✓</Text> : null}
      </Pressable>
    );
  };

  return (
    <View>
      <Pressable accessibilityRole="button" accessibilityLabel="Subject" accessibilityState={{ expanded: open }} onPress={() => setOpen((v) => !v)} style={[styles.trigger, { backgroundColor: colors.surface, borderColor: open ? colors.primary : colors.border, borderRadius: radii.md, paddingHorizontal: spacing.md }]}>
        <Text numberOfLines={1} style={{ flex: 1, color: selected ? colors.text : colors.textMuted, fontSize: fontSize.md, fontWeight: fontWeight.semibold }}>{selected ? selected.name : 'No subject'}</Text>
        <View style={[styles.chevron, { borderColor: colors.textMuted, transform: [{ rotate: open ? '225deg' : '45deg' }, { translateY: open ? 2 : -2 }] }]} />
      </Pressable>
      {open ? (
        <View style={[styles.list, { borderColor: colors.border, borderRadius: radii.md, backgroundColor: colors.surface, maxHeight: ROW_HEIGHT * VISIBLE_ROWS, marginTop: spacing.xs }]}>
          <ScrollView nestedScrollEnabled keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator>
            {option('none', 'No subject', null, subjects.length === 0)}
            {subjects.map((s, i) => option(s.id, s.name, s.id, i === subjects.length - 1))}
          </ScrollView>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  trigger: { flexDirection: 'row', alignItems: 'center', minHeight: 44, borderWidth: 1 },
  chevron: { width: 9, height: 9, borderRightWidth: 2, borderBottomWidth: 2, marginLeft: 8 },
  list: { borderWidth: 1, overflow: 'hidden' },
  option: { flexDirection: 'row', alignItems: 'center' },
});
