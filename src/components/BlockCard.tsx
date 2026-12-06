import { Pressable, StyleSheet, Text, View } from 'react-native';

import { formatTime12h } from '../lib/dates';
import type { ClassPhase } from '../lib/day';
import type { DayBlock } from '../lib/layout';
import type { TickCrossState } from '../lib/marking';
import { useTheme } from '../theme/ThemeProvider';

export function timeLabel(time: string): string {
  return formatTime12h(time).replace(/ AM| PM/, '');
}

export interface TodayMarking {
  phase: ClassPhase;
  state: TickCrossState;
  onPresent: () => void;
  onAbsent: () => void;
}

interface BlockCardProps {
  item: DayBlock;
  subjectName: string | null;
  /** Only today's classes carry a badge and ✓ / ✗. */
  today: TodayMarking | null;
  onPressTime: () => void;
  onPressCell: () => void;
}

/** Small glass-style ✓ / ✗: tinted and see-through until chosen, then filled. */
function MarkButton({ kind, selected, onPress }: { kind: 'present' | 'absent'; selected: boolean; onPress: () => void }) {
  const { colors, radii, fontSize, fontWeight } = useTheme();
  const tone = kind === 'present' ? colors.safe : colors.danger;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={kind === 'present' ? 'Mark present' : 'Mark absent'}
      accessibilityHint={selected ? 'Tap again to remove the mark' : undefined}
      accessibilityState={{ selected }}
      hitSlop={6}
      onPress={onPress}
      style={({ pressed }) => [styles.mark, { borderRadius: radii.md, borderColor: `${tone}${selected ? 'FF' : '66'}`, backgroundColor: `${tone}${selected ? 'E6' : '1F'}`, opacity: pressed ? 0.7 : 1 }]}
    >
      <Text style={{ color: selected ? colors.onPrimary : tone, fontSize: fontSize.lg, fontWeight: fontWeight.bold }}>{kind === 'present' ? '✓' : '✗'}</Text>
    </Pressable>
  );
}

const PHASE_LABEL: Record<ClassPhase, string> = { upcoming: 'Upcoming', active: 'Active', finished: 'Finished' };

export function BlockCard({ item, subjectName, today, onPressTime, onPressCell }: BlockCardProps) {
  const { colors, spacing, radii, fontSize, fontWeight, numberFontFamily, headlineFontFamily } = useTheme();
  const { block, cell } = item;
  const range = `${timeLabel(block.start)} – ${timeLabel(block.end)}`;

  if (cell.type === 'lunch') {
    return (
      <Pressable accessibilityRole="button" accessibilityLabel={`Lunch, ${range}. Tap to change the time.`} onPress={onPressTime} style={[styles.lunch, { marginBottom: spacing.md, columnGap: spacing.md }]}>
        <View style={[styles.line, { backgroundColor: colors.border }]} />
        <Text style={{ color: colors.textMuted, fontSize: fontSize.xs, fontWeight: fontWeight.bold, letterSpacing: 1.5 }}>{`LUNCH · ${range}`}</Text>
        <View style={[styles.line, { backgroundColor: colors.border }]} />
      </Pressable>
    );
  }

  const active = today?.phase === 'active';
  const title = cell.type === 'subject' ? subjectName ?? 'Subject' : cell.type === 'free' ? 'Free lecture' : '+ Add subject';
  const titleColor = cell.type === 'subject' ? colors.text : cell.type === 'free' ? colors.textMuted : colors.primary;

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.xl, marginBottom: spacing.md, padding: spacing.md, shadowColor: colors.primary }]}>
      <View style={styles.top}>
        <Pressable accessibilityRole="button" accessibilityLabel={`${range}. Tap to change the time.`} onPress={onPressTime} style={[styles.time, { backgroundColor: active ? colors.primarySoft : colors.surfaceMuted, borderColor: active ? colors.safeBorder : colors.border, borderRadius: radii.md }]}>
          <Text style={{ color: colors.primary, fontFamily: numberFontFamily, fontSize: fontSize.xs, fontWeight: fontWeight.bold }}>{timeLabel(block.start)}</Text>
          <Text style={{ color: colors.primary, fontFamily: numberFontFamily, fontSize: fontSize.xs }}>{timeLabel(block.end)}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel={`${title}. Tap to change.`} onPress={onPressCell} style={[styles.info, { paddingHorizontal: spacing.md }]}>
          <Text numberOfLines={2} style={{ color: titleColor, fontFamily: cell.type === 'subject' ? headlineFontFamily : undefined, fontSize: cell.type === 'subject' ? fontSize.lg : fontSize.md, fontWeight: cell.type === 'empty' ? fontWeight.semibold : fontWeight.bold, fontStyle: cell.type === 'free' ? 'italic' : 'normal' }}>{title}</Text>
        </Pressable>
        {today && cell.type === 'subject' ? (
          <View style={[styles.marks, { columnGap: spacing.sm }]}>
            <MarkButton kind="present" selected={today.state === 'present'} onPress={today.onPresent} />
            <MarkButton kind="absent" selected={today.state === 'absent'} onPress={today.onAbsent} />
          </View>
        ) : null}
        {today && cell.type === 'subject' ? (
          <View style={[styles.badge, { backgroundColor: active ? colors.primary : colors.surfaceMuted, borderColor: active ? colors.primary : colors.border, borderRadius: radii.full, marginLeft: spacing.sm }]}>
            <Text style={{ color: active ? colors.onPrimary : colors.textMuted, fontSize: fontSize.xs, fontWeight: fontWeight.medium }}>{PHASE_LABEL[today.phase]}</Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.07, shadowRadius: 10, elevation: 3 },
  top: { flexDirection: 'row', alignItems: 'center', minHeight: 56 },
  time: { alignItems: 'center', borderWidth: 1, justifyContent: 'center', minHeight: 52, width: 62 },
  info: { flex: 1, minHeight: 48, justifyContent: 'center' },
  marks: { flexDirection: 'row', alignItems: 'center' },
  mark: { width: 38, height: 38, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  badge: { borderWidth: 1, paddingHorizontal: 10, paddingVertical: 6 },
  lunch: { alignItems: 'center', flexDirection: 'row', minHeight: 48 },
  line: { flex: 1, height: 1 },
});
