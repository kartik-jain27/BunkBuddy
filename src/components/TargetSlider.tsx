import { useRef, useState } from 'react';
import { PanResponder, StyleSheet, Text, View } from 'react-native';

import { positionFromTarget, TARGET_MAX, TARGET_MIN, targetFromPosition } from '../lib/targetSlider';
import { useTheme } from '../theme/ThemeProvider';

interface TargetSliderProps {
  value: number;
  /** Called while dragging, for a live readout. */
  onPreview: (value: number) => void;
  /** Called once when the finger lifts (or on a tap). */
  onCommit: (value: number) => void;
}

/** Drag or tap along the bar to set the target (50–95%). Saves once, on release. */
export function TargetSlider({ value, onPreview, onCommit }: TargetSliderProps) {
  const { colors, fontSize } = useTheme();
  const [width, setWidth] = useState(0);
  const [dragValue, setDragValue] = useState<number | null>(null);
  const live = useRef({ width, onPreview, onCommit });
  live.current = { width, onPreview, onCommit };
  const startX = useRef(0);
  const last = useRef(value);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (e) => {
        startX.current = e.nativeEvent.locationX;
        const next = targetFromPosition(startX.current, live.current.width);
        last.current = next;
        setDragValue(next);
        live.current.onPreview(next);
      },
      onPanResponderMove: (_, gesture) => {
        const next = targetFromPosition(startX.current + gesture.dx, live.current.width);
        if (next === last.current) return;
        last.current = next;
        setDragValue(next);
        live.current.onPreview(next);
      },
      onPanResponderRelease: () => {
        setDragValue(null);
        live.current.onCommit(last.current);
      },
      onPanResponderTerminate: () => setDragValue(null),
    }),
  ).current;

  const shown = dragValue ?? value;
  const percent = `${positionFromTarget(shown) * 100}%` as const;

  return (
    <View>
      <View
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel="Attendance target"
        accessibilityValue={{ min: TARGET_MIN, max: TARGET_MAX, now: shown }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(e) => onCommit(Math.max(TARGET_MIN, Math.min(TARGET_MAX, shown + (e.nativeEvent.actionName === 'increment' ? 1 : -1))))}
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        style={styles.touch}
        {...panResponder.panHandlers}
      >
        <View pointerEvents="none" style={[styles.track, { backgroundColor: colors.border }]}>
          <View style={[styles.fill, { backgroundColor: colors.primary, width: percent }]} />
        </View>
        <View pointerEvents="none" style={[styles.thumb, { backgroundColor: colors.primary, borderColor: colors.surface, left: percent }]} />
      </View>
      <View style={styles.labels}>
        <Text style={{ color: colors.textMuted, fontSize: fontSize.xs }}>{TARGET_MIN}%</Text>
        <Text style={{ color: colors.textMuted, fontSize: fontSize.xs }}>{TARGET_MAX}%</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  touch: { height: 40, justifyContent: 'center' },
  track: { height: 8, borderRadius: 4, overflow: 'hidden' },
  fill: { height: '100%' },
  thumb: { position: 'absolute', width: 24, height: 24, borderRadius: 12, borderWidth: 2, top: 8, transform: [{ translateX: -12 }] },
  labels: { flexDirection: 'row', justifyContent: 'space-between' },
});
