import { useMemo, useRef, type ReactNode } from 'react';
import { Animated, PanResponder, Pressable, StyleSheet } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';
import { TrashIcon } from './TrashIcon';

const REVEAL = 96;
const OPEN_FADE = 10;

interface SwipeToDeleteProps {
  children: ReactNode;
  onDelete: () => void;
  disabled?: boolean;
  label?: string;
}

/** Swipe a row left to reveal ONE Delete button behind it. */
export function SwipeToDelete({ children, onDelete, disabled = false, label = 'Delete subject' }: SwipeToDeleteProps) {
  const { colors, radii } = useTheme();
  const x = useRef(new Animated.Value(0)).current;
  const open = useRef(false);
  const start = useRef(0);

  const settle = (toOpen: boolean) => {
    open.current = toOpen;
    Animated.spring(x, { toValue: toOpen ? -REVEAL : 0, useNativeDriver: true, bounciness: 0 }).start();
  };

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => false,
        onMoveShouldSetPanResponder: (_, g) => !disabled && Math.abs(g.dx) > 10 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
        onPanResponderGrant: () => {
          start.current = open.current ? -REVEAL : 0;
        },
        onPanResponderMove: (_, g) => x.setValue(Math.max(-REVEAL, Math.min(0, start.current + g.dx))),
        onPanResponderRelease: (_, g) => settle(start.current + g.dx < -REVEAL / 2 || g.vx < -0.6),
        onPanResponderTerminate: () => settle(open.current),
        onPanResponderTerminationRequest: () => false,
      }),
    // settle and x are stable for the life of the row
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [disabled],
  );

  const buttonOpacity = x.interpolate({ inputRange: [-REVEAL, -OPEN_FADE, 0], outputRange: [1, 0, 0], extrapolate: 'clamp' });

  return (
    <Animated.View>
      <Animated.View style={[styles.button, { width: REVEAL + radii.xl, opacity: buttonOpacity }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={label}
          onPress={() => {
            settle(false);
            onDelete();
          }}
          style={[styles.pressable, { borderRadius: radii.xl, paddingLeft: radii.xl, backgroundColor: colors.dangerSoft, borderColor: colors.dangerBorder }]}
        >
          <TrashIcon color={colors.text} />
        </Pressable>
      </Animated.View>
      <Animated.View {...panResponder.panHandlers} style={{ transform: [{ translateX: x }] }}>
        {children}
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  button: { position: 'absolute', right: 0, top: 0, bottom: 0 },
  pressable: { flex: 1, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
});
