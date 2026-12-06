import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Task } from '../lib/tasks';
import { dueLabel } from '../lib/taskLabels';
import { useTheme } from '../theme/ThemeProvider';

interface TaskRowProps {
  task: Task;
  subjectName: string | null;
  todayKey: string;
  onToggle: () => void;
  onPress: () => void;
  /** Lets the row start a drag-to-reorder on long press. */
  onLongPress?: () => void;
  onPressOut?: () => void;
  dragging?: boolean;
}

export function TaskRow({ task, subjectName, todayKey, onToggle, onPress, onLongPress, onPressOut, dragging = false }: TaskRowProps) {
  const { colors, spacing, radii, fontSize, fontWeight, lineHeight, headlineFontFamily } = useTheme();
  const due = task.dueDate ? dueLabel(task.dueDate, todayKey) : null;
  const overdue = due?.overdue === true && !task.done;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${task.title}. Tap to edit.${onLongPress ? ' Hold and drag to reorder.' : ''}`}
      onPress={onPress}
      onLongPress={onLongPress}
      onPressOut={onPressOut}
      delayLongPress={350}
      style={({ pressed }) => [styles.row, { backgroundColor: colors.surface, borderColor: dragging ? colors.primary : colors.border, borderRadius: radii.xl, padding: spacing.md, opacity: pressed || dragging ? 0.86 : 1, shadowColor: colors.primary, transform: [{ scale: dragging ? 1.03 : 1 }] }]}
    >
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: task.done }}
        accessibilityLabel={task.done ? 'Mark as not done' : 'Mark as done'}
        hitSlop={10}
        onPress={onToggle}
        style={[styles.checkbox, { borderColor: task.done ? colors.primary : colors.border, backgroundColor: task.done ? colors.primary : 'transparent', borderRadius: radii.sm }]}
      >
        {task.done ? <Text style={{ color: colors.onPrimary, fontSize: fontSize.md, fontWeight: fontWeight.bold }}>✓</Text> : null}
      </Pressable>
      <View style={{ flex: 1, marginLeft: spacing.md }}>
        <Text numberOfLines={2} style={{ color: task.done ? colors.textMuted : colors.text, fontFamily: headlineFontFamily, fontSize: fontSize.lg, fontWeight: '700', lineHeight: lineHeight.lg, textDecorationLine: task.done ? 'line-through' : 'none' }}>{task.title}</Text>
        {due || subjectName ? (
          <View style={[styles.chips, { marginTop: spacing.sm }]}>
            {due ? <Text style={[styles.chip, { color: overdue ? colors.danger : colors.textMuted, backgroundColor: overdue ? colors.dangerSoft : 'transparent', borderColor: overdue ? colors.dangerBorder : colors.border, borderRadius: radii.sm, fontSize: fontSize.xs }]}>{due.text}</Text> : null}
            {subjectName ? <Text style={[styles.chip, { color: colors.textMuted, borderColor: colors.border, borderRadius: radii.sm, fontSize: fontSize.xs }]}>{subjectName.toUpperCase()}</Text> : null}
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', borderWidth: 1, shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 3 },
  checkbox: { width: 28, height: 28, borderWidth: 2, alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderWidth: 1, paddingHorizontal: 8, paddingVertical: 3, fontWeight: '600', overflow: 'hidden' },
});
