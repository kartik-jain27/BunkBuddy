import { useEffect, useMemo, useState } from 'react';
import { Animated, FlatList, LayoutAnimation, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AddSubjectSheet } from '../src/components/AddSubjectSheet';
import { AppHeader } from '../src/components/AppHeader';
import { AppBottomNav } from '../src/components/AppBottomNav';
import { Card } from '../src/components/Card';
import { DragIdContext, useDragCell } from '../src/components/DragCell';
import { EmptyState } from '../src/components/EmptyState';
import { FilterChip } from '../src/components/FilterChip';
import { ProgressRing } from '../src/components/ProgressRing';
import { useSnackbar } from '../src/components/Snackbar';
import { useUndoSnackbar } from '../src/components/useUndoSnackbar';
import { EditCountsSheet } from '../src/components/EditCountsSheet';
import { SubjectMenuSheet } from '../src/components/SubjectMenuSheet';
import { SwipeToDelete } from '../src/components/SwipeToDelete';
import { SubjectCard } from '../src/components/SubjectCard';
import { useProfile } from '../src/hooks/useProfile';
import { useReorderDrag } from '../src/hooks/useReorderDrag';
import { useQuickMark } from '../src/hooks/useQuickMark';
import type { SubjectWithCounts } from '../src/db/types';
import { useSubjects } from '../src/hooks/useSubjects';
import { absentCount, formatPercentage, percentage, riskLevel, sumCounts, type AttendanceStatus } from '../src/lib/attendance';
import { greetingFor } from '../src/lib/greeting';
import { applyVisibleOrder, sortByOrder } from '../src/lib/reorder';
import { capitalizeWords } from '../src/lib/profile';
import { pickColor } from '../src/lib/subjects';
import { useTheme } from '../src/theme/ThemeProvider';

export default function Home() {
  const { colors, spacing, radii, fontSize, fontWeight, numberFontFamily, headlineFontFamily } = useTheme();
  const { profile } = useProfile();
  const {
    subjects,
    loading,
    error,
    createSubject,
    reorderSubjects,
    updateSubject,
    deleteSubject,
    restoreSubject,
  } = useSubjects();
  const { show } = useSnackbar();
  const { quickMark, undoLatest } = useQuickMark();
  const { showUndoable, showError } = useUndoSnackbar();
  const [addVisible, setAddVisible] = useState(false);
  const [menuSubject, setMenuSubject] = useState<SubjectWithCounts | null>(null);
  const [editSubject, setEditSubject] = useState<SubjectWithCounts | null>(null);
  const [pendingOrder, setPendingOrder] = useState<string[] | null>(null);
  const [filter, setFilter] = useState<'all' | 'critical' | 'safe'>('all');

  const changeFilter = (next: 'all' | 'critical' | 'safe') => {
    LayoutAnimation.configureNext(LayoutAnimation.create(260, LayoutAnimation.Types.easeInEaseOut, LayoutAnimation.Properties.opacity));
    setFilter(next);
  };

  const target = profile?.targetPct ?? 75;
  const overall = useMemo(() => sumCounts(subjects), [subjects]);
  const overallPercentage = formatPercentage(overall);
  const ordered = useMemo(() => (pendingOrder ? sortByOrder(subjects, pendingOrder) : subjects), [subjects, pendingOrder]);
  const visibleSubjects = ordered.filter((subject) => filter === 'all' || (filter === 'critical' ? riskLevel(subject, target) === 'danger' : riskLevel(subject, target) === 'safe'));
  const criticalCount = subjects.filter((subject) => riskLevel(subject, target) === 'danger').length;

  useEffect(() => {
    if (pendingOrder && subjects.length === pendingOrder.length && subjects.every((subject, i) => subject.id === pendingOrder[i])) {
      setPendingOrder(null);
    }
  }, [subjects, pendingOrder]);

  const drag = useReorderDrag<SubjectWithCounts>({
    visibleIds: visibleSubjects.map((subject) => subject.id),
    onDrop: (visibleOrder) => {
      const next = applyVisibleOrder(ordered.map((subject) => subject.id), visibleOrder);
      setPendingOrder(next);
      reorderSubjects(next).catch(() => {
        setPendingOrder(null);
        show({ message: "Couldn't reorder subjects. Try again." });
      });
    },
  });

  const { reportRow } = drag;
  const Cell = useDragCell(reportRow);

  const markSubject = (subjectId: string, status: AttendanceStatus) => {
    quickMark(subjectId, status).then(showUndoable).catch(() => showError("Couldn't save that mark. Try again."));
  };

  const undoSubject = (subjectId: string) => {
    undoLatest(subjectId)
      .then((result) => (result ? showUndoable(result) : show({ message: 'Nothing to undo yet.' })))
      .catch(() => showError("Couldn't undo that. Try again."));
  };

  const removeSubject = (subject: SubjectWithCounts) => {
    deleteSubject(subject.id)
      .then((token) => showUndoable({ message: `${subject.name} deleted.`, undo: () => restoreSubject(token) }))
      .catch(() => showError("Couldn't delete that subject. Try again."));
  };

  const renderHeader = () => (
    <>
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <Text style={{ color: colors.primary, fontFamily: numberFontFamily, fontSize: fontSize.xxl, fontStyle: 'italic', fontWeight: fontWeight.semibold, marginTop: spacing.lg }}>{greetingFor(new Date().getHours())}</Text>
          <Text style={{ color: colors.text, fontFamily: headlineFontFamily, fontSize: fontSize.hero, fontWeight: '700' }}>{profile?.displayName ? capitalizeWords(profile.displayName) : 'Welcome'}</Text>
        </View>
      </View>

      <Card style={{ marginTop: spacing.lg, shadowColor: colors.primary, shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.14, shadowRadius: 12, elevation: 5 }}>
        <View style={styles.summaryTop}><ProgressRing value={percentage(overall)} text={`${overallPercentage}%`} size={132} stroke={10} /><View style={{ flex: 1, marginLeft: spacing.xl }}><Text style={{ color: colors.textMuted, fontSize: fontSize.sm, fontWeight: fontWeight.bold, letterSpacing: 2 }}>OVERALL{`\n`}ATTENDANCE</Text><Text style={{ color: colors.text, fontSize: fontSize.lg, fontWeight: fontWeight.semibold, marginTop: spacing.md }}>Target {target}%</Text></View></View>
      </Card>

      <View style={[styles.statsRow, { marginTop: spacing.md, columnGap: spacing.md }]}>
        <SummaryCard label="Attended" value={overall.present} />
        <SummaryCard label="Bunked" value={absentCount(overall)} />
        <SummaryCard label="Occurred" value={overall.total} />
      </View>

      <View style={[styles.filters, { marginTop: spacing.xl, marginBottom: spacing.lg }]}>
        <View style={styles.filterChips}>
          <FilterChip label="All" active={filter === 'all'} onPress={() => changeFilter('all')} />
          <FilterChip label={`Critical · ${criticalCount}`} danger={filter === 'critical'} active={filter === 'critical'} onPress={() => changeFilter('critical')} />
          <FilterChip label="Safe" active={filter === 'safe'} onPress={() => changeFilter('safe')} />
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Add a subject" onPress={() => setAddVisible(true)} style={({ pressed }) => [styles.addIcon, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.full, borderWidth: 1, opacity: pressed ? 0.7 : 1 }]}>
          <Text style={{ color: colors.textMuted, fontSize: fontSize.xl, lineHeight: fontSize.xl }}>+</Text>
        </Pressable>
      </View>
    </>
  );

  return (
    <SafeAreaView style={[styles.fill, { backgroundColor: colors.background }]} edges={['top']}>
      <AppHeader />
      {loading && subjects.length === 0 ? (
        <View style={styles.centered}>
          <Text style={{ color: colors.textMuted }}>Loading your attendance…</Text>
        </View>
      ) : (
        <DragIdContext.Provider value={drag.draggingId}>
          <FlatList
            ref={drag.listRef}
            {...drag.listProps}
            data={visibleSubjects}
            extraData={drag.draggingId}
            keyExtractor={(subject) => subject.id}
            CellRendererComponent={Cell}
            renderItem={({ item }) => (
              <Animated.View style={{ marginBottom: spacing.md, transform: [{ translateY: drag.draggingId === item.id ? 0 : drag.getShift(item.id) }] }}>
                <SwipeToDelete disabled={drag.draggingId !== null} onDelete={() => removeSubject(item)}>
                  <SubjectCard
                    subject={item}
                    target={target}
                    dragging={drag.draggingId === item.id}
                    dragY={drag.dragY}
                    onPresent={() => markSubject(item.id, 'present')}
                    onAbsent={() => markSubject(item.id, 'absent')}
                    onMenu={() => setMenuSubject(item)}
                    onLongPress={() => drag.startDrag(item.id)}
                    onRelease={drag.release}
                    onGrab={drag.grab}
                    onDrag={drag.update}
                    onDragEnd={drag.finish}
                    onDragCancel={drag.cancel}
                  />
                </SwipeToDelete>
              </Animated.View>
            )}
            ListHeaderComponent={renderHeader()}
            ListEmptyComponent={<EmptyState message="No subjects in this view." actionLabel="Add subject" onAction={() => setAddVisible(true)} />}
            ListFooterComponent={error ? <Text style={{ color: colors.danger, textAlign: 'center' }}>{error}</Text> : undefined}
            contentContainerStyle={{ paddingHorizontal: spacing.xl, paddingTop: spacing.lg, paddingBottom: spacing.xxl + 72 }}
            showsVerticalScrollIndicator={false}
          />
        </DragIdContext.Provider>
      )}

      <AddSubjectSheet
        visible={addVisible}
        onClose={() => setAddVisible(false)}
        onCreate={async (draft) => {
          await createSubject({ ...draft, color: pickColor(subjects.map((subject) => subject.color)) });
          show({ message: `${draft.name} added.` });
        }}
      />
      <SubjectMenuSheet subject={menuSubject} onClose={() => setMenuSubject(null)} onUndo={undoSubject} onEdit={setEditSubject} />
      <EditCountsSheet
        subject={editSubject}
        onClose={() => setEditSubject(null)}
        onSave={async (subject, initialPresent, initialTotal) => {
          await updateSubject(subject.id, { initialPresent, initialTotal });
          show({ message: `${subject.name} updated.` });
        }}
      />
      <AppBottomNav />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  headerRow: { flexDirection: 'row', alignItems: 'center' },
  summaryTop: { flexDirection: 'row', alignItems: 'center' },
  statsRow: { flexDirection: 'row' },
  filters: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  filterChips: { flex: 1, flexDirection: 'row', gap: 8 },
  addIcon: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
});

function SummaryCard({ label, value }: { label: string; value: number }) {
  const { colors, spacing, radii, fontSize, fontWeight, numberFontFamily } = useTheme();
  return (
    <Card style={{ flex: 1, padding: spacing.md, borderRadius: radii.lg, shadowColor: colors.primary, shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 3 }}>
      <Text style={{ color: colors.text, fontFamily: numberFontFamily, fontSize: fontSize.xl, fontWeight: fontWeight.bold }}>{value}</Text>
      <Text style={{ color: colors.textMuted, fontSize: fontSize.xs, fontWeight: fontWeight.bold, marginTop: spacing.xs }}>{label}</Text>
    </Card>
  );
}
