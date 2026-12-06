import { useEffect, useRef, type ReactNode } from 'react';
import { Animated, Easing, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '../../theme/ThemeProvider';

export const STAGE_W = 280;
export const STAGE_H = 180;
export type Value = Animated.AnimatedInterpolation<number>;

/** 0 → 1 over `ms`, forever. Every demo reads its timeline from this one value. */
export function useLoop(ms: number): Animated.Value {
  const progress = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.timing(progress, { toValue: 1, duration: ms, easing: Easing.linear, useNativeDriver: true }));
    loop.start();
    return () => loop.stop();
  }, [progress, ms]);
  return progress;
}

/** Keyframes: [[time 0..1, value], ...]. */
export function ramp(progress: Animated.Value, points: ReadonlyArray<readonly [number, number]>): Value {
  return progress.interpolate({ inputRange: points.map((p) => p[0]), outputRange: points.map((p) => p[1]), extrapolate: 'clamp' });
}

export const at = (left: number, top: number, width?: number, height?: number): ViewStyle => ({ position: 'absolute', left, top, width, height });

export function Stage({ children }: { children: ReactNode }) {
  const { colors, radii } = useTheme();
  return <View style={[styles.stage, { backgroundColor: colors.surfaceMuted, borderRadius: radii.lg }]}>{children}</View>;
}

export function MiniCard({ style, children }: { style?: Animated.WithAnimatedValue<StyleProp<ViewStyle>>; children?: ReactNode }) {
  const { colors, radii } = useTheme();
  return <Animated.View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.md }, style]}>{children}</Animated.View>;
}

interface FingerProps {
  x: Value;
  y: Value;
  press?: Value;
  opacity?: Value;
}

/** A translucent ring standing in for the finger. x / y are its top-left corner. */
export function Finger({ x, y, press, opacity }: FingerProps) {
  const { colors } = useTheme();
  return (
    <Animated.View pointerEvents="none" style={[styles.finger, { borderColor: colors.text, opacity: opacity ?? 0.85, transform: [{ translateX: x }, { translateY: y }, { scale: press ?? 1 }] }]}>
      <View style={[styles.fingerDot, { backgroundColor: colors.text }]} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  stage: { width: STAGE_W, height: STAGE_H, overflow: 'hidden', alignSelf: 'center' },
  card: { position: 'absolute', borderWidth: 1 },
  finger: { position: 'absolute', left: 0, top: 0, width: 34, height: 34, borderRadius: 17, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  fingerDot: { width: 10, height: 10, borderRadius: 5, opacity: 0.35 },
});
