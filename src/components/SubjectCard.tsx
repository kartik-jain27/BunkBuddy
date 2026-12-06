import { useRef } from 'react';
import { Animated, PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';

import type { SubjectWithCounts } from '../db/types';
import { formatPercentage, percentage, riskLevel, type RiskLevel } from '../lib/attendance';
import { cardStatus } from '../lib/cardStatus';
import { useTheme } from '../theme/ThemeProvider';
import { ProgressRing } from './ProgressRing';

export interface SubjectCardProps {
  subject: SubjectWithCounts;
  target: number;
  dragging?: boolean;
  onPresent: () => void;
  onAbsent: () => void;
  onMenu: () => void;
  dragY: Animated.Value;
  onLongPress: () => void;
  onRelease: () => void;
  onGrab: () => void;
  onDrag: (distanceY: number) => void;
  onDragEnd: (distanceY: number) => void;
  onDragCancel: () => void;
}

export function SubjectCard({ subject, target, dragging = false, onPresent, onAbsent, onMenu, dragY, onLongPress, onRelease, onGrab, onDrag, onDragEnd, onDragCancel }: SubjectCardProps) {
  const { colors, spacing, radii, fontSize, fontWeight, numberFontFamily, layout } = useTheme();
  const risk: RiskLevel = riskLevel(subject, target);
  const live = useRef({ dragging, onGrab, onDrag, onDragEnd, onDragCancel });
  live.current = { dragging, onGrab, onDrag, onDragEnd, onDragCancel };
  const panResponder = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => false,
    onMoveShouldSetPanResponder: () => live.current.dragging,
    onMoveShouldSetPanResponderCapture: () => live.current.dragging,
    onPanResponderGrant: () => live.current.onGrab(),
    onPanResponderMove: (_, gesture) => live.current.onDrag(gesture.dy),
    onPanResponderRelease: (_, gesture) => live.current.onDragEnd(gesture.dy),
    onPanResponderTerminate: () => live.current.onDragCancel(),
    onPanResponderTerminationRequest: () => false,
  })).current;

  const progress = percentage(subject);
  const status = cardStatus(subject, target);
  const toneColor = status.tone === 'danger' ? colors.danger : colors.primary;

  return (
    <Animated.View {...panResponder.panHandlers} style={{ transform: [{ translateY: dragging ? dragY : 0 }] }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${subject.name}, ${formatPercentage(subject)} attendance. Hold and drag to reorder.`}
        delayLongPress={350}
        onLongPress={onLongPress}
        onPressOut={onRelease}
        style={({ pressed }) => [styles.card, { backgroundColor: risk === 'danger' ? colors.dangerSoft : colors.surface, borderColor: dragging ? colors.primary : risk === 'danger' ? colors.dangerBorder : risk === 'safe' ? colors.safeBorder : colors.border, borderRadius: radii.xl, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, opacity: pressed || dragging ? 0.86 : 1, shadowColor: colors.primary, shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.14, shadowRadius: 12, elevation: 5, transform: [{ scale: dragging ? 1.03 : 1 }] }]}
      >
        <View style={styles.topRow}>
          <View style={{ flex: 1 }}>
            <Text numberOfLines={1} style={{ color: colors.text, fontFamily: numberFontFamily, fontSize: fontSize.subject, fontWeight: fontWeight.bold }}>{subject.name}</Text>
            <Text style={{ color: colors.textMuted, fontSize: fontSize.md, fontWeight: fontWeight.semibold, marginTop: spacing.xs }}>{subject.present}/{subject.total} attended</Text>
          </View>
          <ProgressRing value={progress} text={formatPercentage(subject, 0) === '—' ? '—' : `${formatPercentage(subject, 0)}%`} size={60} stroke={6} />
          <Pressable accessibilityRole="button" accessibilityLabel={`${subject.name} options`} hitSlop={8} onPress={onMenu} style={styles.menu}><Text style={{ color: colors.textMuted, fontSize: fontSize.xl, fontWeight: fontWeight.bold }}>⋮</Text></Pressable>
        </View>

        <View style={[styles.status, { backgroundColor: colors.surface, borderColor: risk === 'danger' ? colors.dangerBorder : colors.border, borderRadius: radii.lg, marginTop: spacing.sm, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, columnGap: spacing.md }]}>
          {status.value !== null ? <Text style={{ color: toneColor, fontFamily: numberFontFamily, fontSize: fontSize.xxl, fontWeight: fontWeight.bold, minWidth: 32 }}>{status.value}</Text> : null}
          <Text style={{ flex: 1, color: status.tone === 'none' ? colors.textMuted : colors.text, fontSize: fontSize.md, fontWeight: fontWeight.semibold }}>{status.label}</Text>
        </View>

        <View style={[styles.actions, { columnGap: spacing.md, marginTop: spacing.sm }]}>
          <Pressable accessibilityRole="button" accessibilityLabel={`Mark ${subject.name} present`} onPress={onPresent} style={({ pressed }) => [styles.action, { backgroundColor: colors.primary, borderRadius: radii.full, minHeight: layout.minTouchTarget, opacity: pressed ? 0.75 : 1 }]}>
            <Text style={{ color: colors.onPrimary, fontSize: fontSize.md, fontWeight: fontWeight.bold }}>✓ Present</Text>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel={`Mark ${subject.name} absent`} onPress={onAbsent} style={({ pressed }) => [styles.action, { borderColor: colors.danger, borderRadius: radii.full, borderWidth: 2, minHeight: layout.minTouchTarget, opacity: pressed ? 0.75 : 1 }]}>
            <Text style={{ color: colors.danger, fontSize: fontSize.md, fontWeight: fontWeight.bold }}>× Absent</Text>
          </Pressable>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1 },
  topRow: { flexDirection: 'row', alignItems: 'center' },
  menu: { width: 32, height: 44, alignItems: 'center', justifyContent: 'center', marginLeft: 4, marginRight: -8 },
  status: { flexDirection: 'row', alignItems: 'center', borderWidth: 1 },
  actions: { flexDirection: 'row' },
  action: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
