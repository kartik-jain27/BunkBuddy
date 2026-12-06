import { useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppBottomNav } from '../src/components/AppBottomNav';
import { AppHeader } from '../src/components/AppHeader';
import { ConfirmSheet } from '../src/components/ConfirmSheet';
import { DragIdContext, useDragCell } from '../src/components/DragCell';
import { DragRow } from '../src/components/DragRow';
import { EmptyState } from '../src/components/EmptyState';
import { FilterChip } from '../src/components/FilterChip';
import { useSnackbar } from '../src/components/Snackbar';
import { SwipeToDelete } from '../src/components/SwipeToDelete';
import { TaskComposerModal } from '../src/components/TaskComposerModal';
import { TaskEditSheet } from '../src/components/TaskEditSheet';
import { TaskRow } from '../src/components/TaskRow';
import { useUndoSnackbar } from '../src/components/useUndoSnackbar';
import { useReorderDrag } from '../src/hooks/useReorderDrag';
import { useSubjects } from '../src/hooks/useSubjects';
import { useTasks } from '../src/hooks/useTasks';
import { useTodayKey } from '../src/hooks/useTodayKey';
import { applyVisibleOrder, sortByOrder } from '../src/lib/reorder';
import { pendingSummary } from '../src/lib/taskLabels';
import { buildTaskTabs, filterByTab, splitByDone, subjectForTab, TAB_ALL } from '../src/lib/taskTabs';
import type { Task } from '../src/lib/tasks';
import { useTheme } from '../src/theme/ThemeProvider';

export default function TasksScreen() {
  const { colors, spacing, radii, fontSize, fontWeight, headlineFontFamily } = useTheme();
  const { show } = useSnackbar();
  const { showUndoable, showError } = useUndoSnackbar();
  const { tasks, loading, error, addTask, editTask, toggle, removeTask, clearDone, reorder } = useTasks();
  const { subjects } = useSubjects();
  const todayKey = useTodayKey();
  const [composerOpen, setComposerOpen] = useState(false);
  const [showDone, setShowDone] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [selectedTab, setSelectedTab] = useState(TAB_ALL);
  const [pendingOrder, setPendingOrder] = useState<string[] | null>(null);

  const tabs = useMemo(() => buildTaskTabs(tasks, subjects), [tasks, subjects]);
  const tab = tabs.some((t) => t.key === selectedTab) ? selectedTab : TAB_ALL;
  const everything = useMemo(() => splitByDone(tasks), [tasks]);
  const inTab = useMemo(() => splitByDone(filterByTab(tasks, subjects, tab)), [tasks, subjects, tab]);
  const allActive = useMemo(() => (pendingOrder ? sortByOrder(everything.active, pendingOrder) : everything.active), [everything.active, pendingOrder]);
  const visibleActive = useMemo(() => (pendingOrder ? sortByOrder(inTab.active, pendingOrder) : inTab.active), [inTab.active, pendingOrder]);
  const subjectNames = useMemo(() => new Map(subjects.map((s) => [s.id, s.name])), [subjects]);

  useEffect(() => {
    if (!pendingOrder) return;
    const same = everything.active.length === pendingOrder.length && everything.active.every((task, i) => task.id === pendingOrder[i]);
    if (same || everything.active.length !== pendingOrder.length) setPendingOrder(null);
  }, [everything.active, pendingOrder]);

  const drag = useReorderDrag<Task>({
    visibleIds: visibleActive.map((task) => task.id),
    onDrop: (visibleOrder) => {
      const next = applyVisibleOrder(allActive.map((task) => task.id), visibleOrder);
      setPendingOrder(next);
      reorder(next).catch(() => {
        setPendingOrder(null);
        showError("Couldn't reorder tasks. Try again.");
      });
    },
  });
  const Cell = useDragCell(drag.reportRow);

  const add = async (title: string, dueDate: string | null, subjectId: string | null) => {
    try {
      return (await addTask(title, dueDate, subjectId)) !== null;
    } catch {
      showError("Couldn't save that task. Try again.");
      return false;
    }
  };

  const remove = (task: Task) => {
    removeTask(task.id).then(showUndoable).catch(() => showError("Couldn't delete that task. Try again."));
  };

  const runClearDone = () => {
    setConfirmClear(false);
    clearDone().then(() => show({ message: 'Cleared.' })).catch(() => showError("Couldn't clear. Try again."));
  };

  const rowFor = (task: Task, dragProps: { dragging: boolean; onLongPress: () => void; onPressOut: () => void } | null) => (
    <View style={{ marginBottom: spacing.sm }}>
      <SwipeToDelete label="Delete task" disabled={drag.draggingId !== null} onDelete={() => remove(task)}>
    <TaskRow
      task={task}
      subjectName={task.subjectId ? subjectNames.get(task.subjectId) ?? null : null}
      todayKey={todayKey}
      onToggle={() => toggle(task.id).catch(() => showError("Couldn't update that task."))}
      onPress={() => setEditing(task)}
      dragging={dragProps?.dragging}
      onLongPress={dragProps?.onLongPress}
      onPressOut={dragProps?.onPressOut}
    />
      </SwipeToDelete>
    </View>
  );

  const header = (
    <View style={{ marginBottom: spacing.md }}>
      <Text style={{ color: colors.text, fontFamily: headlineFontFamily, fontSize: 36, fontWeight: '700' }}>Tasks</Text>
      <Text style={{ color: colors.textMuted, fontSize: fontSize.md, marginTop: spacing.xs }}>{loading ? 'Loading…' : pendingSummary(tabs[0].pending)}</Text>
      {tabs.length > 1 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" style={{ marginTop: spacing.lg, marginHorizontal: -spacing.xl }} contentContainerStyle={{ paddingHorizontal: spacing.xl, columnGap: spacing.sm }}>
          {tabs.map((t) => (
            <FilterChip key={t.key} label={t.pending > 0 ? `${t.label} · ${t.pending}` : t.label} active={t.key === tab} onPress={() => setSelectedTab(t.key)} />
          ))}
        </ScrollView>
      ) : null}
    </View>
  );

  const footer = (
    <View>
      {inTab.done.length > 0 ? (
        <View style={{ marginTop: spacing.md }}>
          <View style={styles.doneHeader}>
            <Pressable accessibilityRole="button" onPress={() => setShowDone((v) => !v)} style={styles.doneTitle}>
              <Text style={{ color: colors.textMuted, fontSize: fontSize.sm, fontWeight: fontWeight.bold, letterSpacing: 1.5 }}>{`DONE · ${inTab.done.length}  ${showDone ? '▴' : '▾'}`}</Text>
            </Pressable>
            {showDone && tab === TAB_ALL ? (
              <Pressable accessibilityRole="button" onPress={() => setConfirmClear(true)} hitSlop={8}>
                <Text style={{ color: colors.danger, fontSize: fontSize.sm, fontWeight: fontWeight.bold }}>Clear done</Text>
              </Pressable>
            ) : null}
          </View>
          {showDone ? inTab.done.map((task) => <View key={task.id}>{rowFor(task, null)}</View>) : null}
        </View>
      ) : null}
      {error ? <Text style={{ color: colors.danger, textAlign: 'center' }}>{error}</Text> : null}
    </View>
  );

  return (
    <SafeAreaView style={[styles.fill, { backgroundColor: colors.background }]} edges={['top']}>
      <AppHeader />
      <DragIdContext.Provider value={drag.draggingId}>
        <FlatList
          ref={drag.listRef}
          {...drag.listProps}
          data={visibleActive}
          extraData={drag.draggingId}
          keyExtractor={(task) => task.id}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          CellRendererComponent={Cell}
          contentContainerStyle={{ paddingHorizontal: spacing.xl, paddingTop: spacing.lg, paddingBottom: spacing.xxl + 96 }}
          ListHeaderComponent={header}
          renderItem={({ item }) => (
            <DragRow dragging={drag.draggingId === item.id} dragY={drag.dragY} shift={drag.getShift(item.id)} onGrab={drag.grab} onDrag={drag.update} onDragEnd={drag.finish} onDragCancel={drag.cancel}>
              {rowFor(item, { dragging: drag.draggingId === item.id, onLongPress: () => drag.startDrag(item.id), onPressOut: drag.release })}
            </DragRow>
          )}
          ListEmptyComponent={loading || inTab.done.length > 0 ? undefined : <EmptyState message="No tasks yet. Tap + to add your first assignment." actionLabel="Add task" onAction={() => setComposerOpen(true)} />}
          ListFooterComponent={footer}
        />
      </DragIdContext.Provider>

      <Pressable accessibilityRole="button" accessibilityLabel="Add a task" onPress={() => setComposerOpen(true)} style={({ pressed }) => [styles.addTask, { right: spacing.xl, bottom: spacing.xxl + 64, backgroundColor: colors.primary, borderRadius: radii.full, opacity: pressed ? 0.75 : 1 }]}>
        <Text style={{ color: colors.onPrimary, fontSize: fontSize.xxl, lineHeight: fontSize.xxl }}>+</Text>
      </Pressable>

      <TaskComposerModal visible={composerOpen} subjects={subjects} todayKey={todayKey} initialSubjectId={subjectForTab(tab)} onAdd={add} onClose={() => setComposerOpen(false)} />
      <ConfirmSheet visible={confirmClear} title="Clear done tasks?" message={`${everything.done.length} finished ${everything.done.length === 1 ? 'task' : 'tasks'} will be removed.`} confirmLabel="Clear" onConfirm={runClearDone} onCancel={() => setConfirmClear(false)} />
      <TaskEditSheet task={editing} subjects={subjects} onClose={() => setEditing(null)} onSave={(id, patch) => editTask(id, patch)} onDelete={remove} />
      <AppBottomNav />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  doneHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  doneTitle: { minHeight: 32, justifyContent: 'center' },
  addTask: { position: 'absolute', width: 56, height: 56, alignItems: 'center', justifyContent: 'center', elevation: 6, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8 },
});
