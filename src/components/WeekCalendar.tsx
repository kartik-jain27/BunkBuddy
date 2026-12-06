import { Pressable, StyleSheet, Text, View } from 'react-native';

import { addDays, isoWeekday, parseDateKey, toDateKey } from '../lib/dates';
import { useTheme } from '../theme/ThemeProvider';

const DAY_INITIALS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'] as const;

function monthDays(cursor: Date): string[] {
  const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
  const start = addDays(toDateKey(first), 1 - isoWeekday(first));
  return Array.from({ length: 42 }, (_, index) => addDays(start, index));
}

interface WeekCalendarProps {
  monthCursor: Date;
  selectedKey: string;
  todayKey: string;
  onSelect: (key: string) => void;
  onChangeMonth: (amount: number) => void;
  onJumpToday: () => void;
}

/** Month grid. Tap a date to see that day's classes. */
export function WeekCalendar({ monthCursor, selectedKey, todayKey, onSelect, onChangeMonth, onJumpToday }: WeekCalendarProps) {
  const { colors, spacing, radii, fontSize, fontWeight, numberFontFamily } = useTheme();
  const days = monthDays(monthCursor);
  const title = monthCursor.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.xl, marginTop: spacing.lg, padding: spacing.md, shadowColor: colors.primary }]}>
      <View style={styles.header}>
        <Text style={{ color: colors.primary, fontFamily: numberFontFamily, fontSize: fontSize.lg, fontWeight: fontWeight.bold }}>{title}</Text>
        <View style={styles.actions}>
          {selectedKey !== todayKey ? (
            <Pressable accessibilityRole="button" accessibilityLabel="Jump to today" onPress={onJumpToday} style={[styles.todayButton, { backgroundColor: colors.primarySoft, borderRadius: radii.full }]}>
              <Text style={{ color: colors.primary, fontSize: fontSize.xs, fontWeight: fontWeight.bold }}>TODAY</Text>
            </Pressable>
          ) : null}
          <Pressable accessibilityLabel="Previous month" accessibilityRole="button" hitSlop={8} onPress={() => onChangeMonth(-1)}><Text style={{ color: colors.primary, fontSize: fontSize.xl }}>‹</Text></Pressable>
          <Pressable accessibilityLabel="Next month" accessibilityRole="button" hitSlop={8} onPress={() => onChangeMonth(1)}><Text style={{ color: colors.primary, fontSize: fontSize.xl }}>›</Text></Pressable>
        </View>
      </View>
      <View style={[styles.divider, { backgroundColor: colors.border }]} />
      <View style={styles.row}>{DAY_INITIALS.map((d, i) => <Text key={i} style={[styles.cell, { textAlign: 'center', color: colors.textMuted, fontSize: fontSize.xs, fontWeight: fontWeight.bold }]}>{d}</Text>)}</View>
      {Array.from({ length: 6 }, (_, row) => (
        <View key={row} style={styles.row}>
          {days.slice(row * 7, row * 7 + 7).map((key) => {
            const date = parseDateKey(key);
            const inMonth = date.getMonth() === monthCursor.getMonth();
            const selected = key === selectedKey;
            const isToday = key === todayKey;
            return (
              <Pressable key={key} accessibilityRole="button" accessibilityLabel={`Select ${key}`} onPress={() => onSelect(key)} style={styles.cell}>
                <View style={[styles.circle, selected && { backgroundColor: colors.primary, borderRadius: radii.md }, !selected && isToday && { borderColor: colors.primary, borderWidth: 1, borderRadius: radii.md }]}>
                  <Text style={{ color: selected ? colors.onPrimary : inMonth ? colors.text : colors.textMuted, fontSize: fontSize.xs, fontWeight: selected || isToday ? fontWeight.bold : fontWeight.regular }}>{date.getDate()}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, elevation: 3, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.07, shadowRadius: 12 },
  header: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  actions: { alignItems: 'center', flexDirection: 'row', gap: 12 },
  todayButton: { paddingHorizontal: 10, paddingVertical: 5 },
  divider: { height: 1, marginVertical: 8 },
  row: { flexDirection: 'row' },
  cell: { alignItems: 'center', flex: 1, justifyContent: 'center', minHeight: 34 },
  circle: { alignItems: 'center', justifyContent: 'center', minHeight: 30, minWidth: 34 },
});
