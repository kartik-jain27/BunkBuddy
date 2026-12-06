import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';

interface ProgressRingProps {
  value: number | null;
  size?: number;
  stroke?: number;
  label?: string;
  text?: string;
}

const DEG = ['-135deg', '45deg'];

/**
 * Starts at 12 o'clock and fills clockwise, and animates whenever `value`
 * changes. Built from two clipped half-circles so it needs no SVG dependency.
 */
export function ProgressRing({ value, size = 120, stroke = 10, label, text }: ProgressRingProps) {
  const { colors, radii, fontSize, fontWeight, numberFontFamily } = useTheme();
  const target = Math.max(0, Math.min(100, value ?? 0));
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.timing(progress, { toValue: target, duration: 650, easing: Easing.out(Easing.cubic), useNativeDriver: true });
    animation.start();
    return () => animation.stop();
  }, [progress, target]);

  const right = progress.interpolate({ inputRange: [0, 50, 100], outputRange: [DEG[0], DEG[1], DEG[1]] });
  const left = progress.interpolate({ inputRange: [0, 50, 100], outputRange: [DEG[0], DEG[0], DEG[1]] });
  const half = size / 2;
  const circle = { width: size, height: size, borderRadius: radii.full, borderWidth: stroke, borderColor: 'transparent' } as const;
  const textSize = size > 100 ? fontSize.xxl : size > 64 ? fontSize.lg : fontSize.md;

  return (
    <View style={{ width: size, height: size }}>
      <View style={[styles.abs, circle, { borderColor: colors.surfaceMuted }]} />
      <View style={[styles.abs, styles.clip, { left: half, width: half, height: size }]}>
        <Animated.View style={[circle, { position: 'absolute', left: -half, borderTopColor: colors.primary, borderRightColor: colors.primary, transform: [{ rotate: right }] }]} />
      </View>
      <View style={[styles.abs, styles.clip, { left: 0, width: half, height: size }]}>
        <Animated.View style={[circle, { position: 'absolute', left: 0, borderBottomColor: colors.primary, borderLeftColor: colors.primary, transform: [{ rotate: left }] }]} />
      </View>
      <View style={styles.center}>
        <Text style={{ color: colors.text, fontFamily: numberFontFamily, fontSize: textSize, fontWeight: fontWeight.semibold }}>{text ?? '—'}</Text>
        {label ? <Text style={{ color: colors.textMuted, fontSize: fontSize.xs }}>{label}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  abs: { position: 'absolute', top: 0 },
  clip: { overflow: 'hidden' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
