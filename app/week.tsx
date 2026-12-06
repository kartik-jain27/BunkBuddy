import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppBottomNav } from '../src/components/AppBottomNav';
import { AppHeader } from '../src/components/AppHeader';
import { BlockCard } from '../src/components/BlockCard';
import { BlockTimeSheet } from '../src/components/BlockTimeSheet';
import { Button } from '../src/components/Button';
import { CellSheet, type CellTarget } from '../src/components/CellSheet';
import { ConfirmSheet } from '../src/components/ConfirmSheet';
import { LayoutWizard } from '../src/components/LayoutWizard';
import { useSnackbar } from '../src/components/Snackbar';
import { useUndoSnackbar } from '../src/components/useUndoSnackbar';
import { WeekCalendar } from '../src/components/WeekCalendar';
import { useDay } from '../src/hooks/useDay';
import { useLayout } from '../src/hooks/useLayout';
import { useSubjects } from '../src/hooks/useSubjects';
import { useTimetable } from '../src/hooks/useTimetable';
import { useTodayKey } from '../src/hooks/useTodayKey';
import type { AttendanceStatus } from '../src/lib/attendance';
import { addDays, isoWeekday, parseDateKey, toDateKey, weekdayName } from '../src/lib/dates';
import { classPhase } from '../src/lib/day';
import { changedBlocks, resolveDay, retimeBlocks, type Block, type DayBlock } from '../src/lib/layout';
import { tickCrossState } from '../src/lib/marking';
import { useTheme } from '../src/theme/ThemeProvider';

export default function WeekScreen() {
  const { colors, spacing, radii, fontSize, fontWeight, headlineFontFamily } = useTheme();
  const { show } = useSnackbar();
  const { showUndoable, showError } = useUndoSnackbar();
  const todayKey = useTodayKey();
  const { subjects } = useSubjects();
  const { slots } = useTimetable();
  const layout = useLayout();
  const day = useDay(todayKey);
  const [selectedKey, setSelectedKey] = useState(todayKey);
  const [monthCursor, setMonthCursor] = useState(() => {
    const today = parseDateKey(todayKey);
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });
  const [wizardOpen, setWizardOpen] = useState(false);
  const [cell, setCell] = useState<CellTarget | null>(null);
  const [timeIndex, setTimeIndex] = useState<number | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const subjectNames = useMemo(() => new Map(subjects.map((s) => [s.id, s.name])), [subjects]);
  const selectedDate = parseDateKey(selectedKey);
  const weekday = isoWeekday(selectedDate);
  const isToday = selectedKey === todayKey;
  const hasClasses = layout.classDays.includes(weekday);
  const items = useMemo(() => resolveDay(layout.blocks, slots, layout.freeKeys, weekday), [layout.blocks, slots, layout.freeKeys, weekday]);
  const sortedBlocks = useMemo(() => [...layout.blocks].sort((a, b) => a.position - b.position), [layout.blocks]);

  const run = (action: Promise<unknown>, failure: string) => action.catch(() => showError(failure));

  const select = (key: string) => {
    setSelectedKey(key);
    const date = parseDateKey(key);
    setMonthCursor(new Date(date.getFullYear(), date.getMonth(), 1));
  };

  const changeMonth = (amount: number) => {
    const next = new Date(monthCursor.getFullYear(), monthCursor.getMonth() + amount, 1);
    const today = parseDateKey(todayKey);
    const isThisMonth = next.getFullYear() === today.getFullYear() && next.getMonth() === today.getMonth();
    setMonthCursor(next);
    setSelectedKey(isThisMonth ? todayKey : toDateKey(next));
  };

  const mark = (item: DayBlock, status: AttendanceStatus) => {
    if (item.cell.type !== 'subject') return;
    const slotId = item.cell.slot.id;
    const row = day.rows.find((r) => r.slot?.id === slotId);
    if (!row) return;
    day.mark(row, status).then(showUndoable).catch(() => showError("Couldn't save that mark. Try again."));
  };

  const saveTimes = (start: string, end: string, moveRest: boolean) => {
    const index = timeIndex;
    setTimeIndex(null);
    if (index === null) return;
    const next = retimeBlocks(sortedBlocks, index, start, end, moveRest);
    if (!next) {
      show({ message: "Those times don't fit in one day." });
      return;
    }
    run(layout.setBlockTimes(changedBlocks(sortedBlocks, next)), "Couldn't save the time. Try again.");
  };

  const finishWizard = async (drafts: Parameters<typeof layout.saveLayout>[0], days: number[]) => {
    await layout.saveLayout(drafts, days);
    setWizardOpen(false);
    show({ message: 'Timetable saved. Tap a block to add a subject.' });
  };

  const reset = () => {
    setConfirmReset(false);
    run(layout.clearLayout(), "Couldn't reset. Try again.");
  };

  const dayTabs = [1, 2, 3, 4, 5, 6, 7].filter((d) => layout.classDays.includes(d));
  const blockAt = (item: DayBlock): number => sortedBlocks.findIndex((b: Block) => b.id === item.block.id);

  return (
    <SafeAreaView style={[styles.fill, { backgroundColor: colors.background }]} edges={['top']}>
      <AppHeader />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: spacing.xl, paddingBottom: spacing.xxl + 72 }} showsVerticalScrollIndicator={false}>
        <Text style={{ color: colors.textMuted, fontSize: fontSize.xs, fontWeight: fontWeight.bold, letterSpacing: 2 }}>YOUR CLASSES</Text>
        <Text style={{ color: colors.text, fontFamily: headlineFontFamily, fontSize: fontSize.display, fontWeight: fontWeight.bold, marginTop: spacing.xs }}>Weekly Timetable</Text>
        {layout.error ? <Text style={{ color: colors.danger, fontSize: fontSize.xs, marginTop: spacing.xs }}>{layout.error}</Text> : null}

        {wizardOpen ? (
          <LayoutWizard onDone={finishWizard} onCancel={() => setWizardOpen(false)} />
        ) : (
          <>
            <WeekCalendar monthCursor={monthCursor} selectedKey={selectedKey} todayKey={todayKey} onSelect={select} onChangeMonth={changeMonth} onJumpToday={() => select(todayKey)} />

            {layout.blocks.length === 0 ? (
              !layout.loading ? (
                <View style={[styles.empty, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.xl, marginTop: spacing.lg, padding: spacing.xl }]}>
                  <Text style={{ color: colors.textMuted, fontSize: fontSize.md, textAlign: 'center', marginBottom: spacing.lg }}>No timetable yet. Set up your day once and it repeats every week.</Text>
                  <Button label="Make timetable" onPress={() => setWizardOpen(true)} />
                </View>
              ) : null
            ) : (
              <>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm, paddingVertical: spacing.md }}>
                  {dayTabs.map((d) => {
                    const active = weekday === d;
                    return (
                      <Pressable key={d} accessibilityRole="tab" accessibilityState={{ selected: active }} onPress={() => select(addDays(selectedKey, d - weekday))} style={[styles.dayPill, { backgroundColor: active ? colors.primary : colors.surface, borderColor: active ? colors.primary : colors.border, borderRadius: radii.full }]}>
                        <Text style={{ color: active ? colors.onPrimary : colors.textMuted, fontSize: fontSize.xs, fontWeight: fontWeight.bold }}>{weekdayName(d).slice(0, 3).toUpperCase()}</Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>

                {hasClasses ? items.map((item) => {
                  const slot = item.cell.type === 'subject' ? item.cell.slot : null;
                  const record = slot ? day.rows.find((r) => r.slot?.id === slot.id)?.record : null;
                  return (
                    <BlockCard
                      key={item.block.id}
                      item={item}
                      subjectName={slot ? subjectNames.get(slot.subjectId) ?? null : null}
                      today={isToday && slot ? { phase: classPhase(slot, todayKey, new Date()), state: tickCrossState(record?.status), onPresent: () => mark(item, 'present'), onAbsent: () => mark(item, 'absent') } : null}
                      onPressTime={() => setTimeIndex(blockAt(item))}
                      onPressCell={() => setCell({ blockId: item.block.id, weekday, weekdayLabel: weekdayName(weekday), cell: item.cell })}
                    />
                  );
                }) : <View style={[styles.empty, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.xl, padding: spacing.xl }]}><Text style={{ color: colors.textMuted, fontSize: fontSize.md }}>No classes on {weekdayName(weekday)}.</Text></View>}

                <Button label="Rebuild timetable" variant="ghost" onPress={() => setConfirmReset(true)} style={{ marginTop: spacing.lg }} />
              </>
            )}
          </>
        )}
      </ScrollView>

      <CellSheet
        target={cell}
        subjects={subjects}
        onClose={() => setCell(null)}
        onPick={(subjectId) => { const c = cell; setCell(null); if (c) run(layout.assignSubject(c.blockId, c.weekday, subjectId), "Couldn't save. Try again."); }}
        onFree={() => { const c = cell; setCell(null); if (c) run(layout.markFree(c.blockId, c.weekday), "Couldn't save. Try again."); }}
        onClear={() => { const c = cell; setCell(null); if (c) run(layout.clearCell(c.blockId, c.weekday), "Couldn't clear. Try again."); }}
      />
      <BlockTimeSheet block={timeIndex === null ? null : sortedBlocks[timeIndex] ?? null} hasLater={timeIndex !== null && timeIndex < sortedBlocks.length - 1} onClose={() => setTimeIndex(null)} onSave={saveTimes} />
      <ConfirmSheet visible={confirmReset} title="Rebuild your timetable?" message="Your time blocks and the subjects placed in them are removed. Attendance you already marked stays." confirmLabel="Rebuild" onConfirm={reset} onCancel={() => setConfirmReset(false)} />
      <AppBottomNav />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  empty: { alignItems: 'center', borderWidth: 1 },
  dayPill: { alignItems: 'center', borderWidth: 1, minWidth: 66, paddingHorizontal: 16, paddingVertical: 9 },
});
