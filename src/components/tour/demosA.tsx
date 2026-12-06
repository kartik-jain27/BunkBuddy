import { Animated, Text, View } from 'react-native';

import { useTheme } from '../../theme/ThemeProvider';
import { at, Finger, MiniCard, ramp, Stage, useLoop } from './demoKit';

const LOOP = 4200;

export function AddDemo() {
  const { colors, fontSize, fontWeight } = useTheme();
  const p = useLoop(LOOP);
  return (
    <Stage>
      <Animated.View style={[at(116, 14, 48, 48), { backgroundColor: colors.primary, borderRadius: 24, alignItems: 'center', justifyContent: 'center', transform: [{ scale: ramp(p, [[0, 1], [0.28, 1], [0.32, 0.85], [0.4, 1], [1, 1]]) }] }]}>
        <Text style={{ color: colors.onPrimary, fontSize: fontSize.xl }}>+</Text>
      </Animated.View>
      <MiniCard style={[at(30, 96, 220, 60), { padding: 12, justifyContent: 'center', opacity: ramp(p, [[0, 0], [0.38, 0], [0.5, 1], [0.85, 1], [0.95, 0], [1, 0]]), transform: [{ translateY: ramp(p, [[0, 12], [0.38, 12], [0.5, 0], [1, 0]]) }] }]}>
        <Text style={{ color: colors.text, fontSize: fontSize.lg, fontWeight: fontWeight.bold }}>Maths</Text>
        <Text style={{ color: colors.textMuted, fontSize: fontSize.sm }}>0/0 attended</Text>
      </MiniCard>
      <Finger x={ramp(p, [[0, 220], [0.25, 125], [0.42, 125], [0.6, 220], [1, 220]])} y={ramp(p, [[0, 150], [0.25, 30], [0.42, 30], [0.6, 150], [1, 150]])} press={ramp(p, [[0, 1], [0.28, 1], [0.33, 0.8], [0.4, 1], [1, 1]])} />
    </Stage>
  );
}

export function MarkDemo() {
  const { colors, fontSize, fontWeight, radii } = useTheme();
  const p = useLoop(LOOP);
  const button = (left: number, label: string, tone: string, fill: ReturnType<typeof ramp>) => (
    <View style={[at(left, 104, 100, 44), { borderColor: colors.border, borderWidth: 1, borderRadius: radii.md, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' }]}>
      <Text style={{ color: tone, fontSize: fontSize.sm, fontWeight: fontWeight.bold }}>{label}</Text>
      <Animated.View style={[at(0, 0, 98, 42), { opacity: fill, backgroundColor: tone, borderRadius: radii.md - 1, alignItems: 'center', justifyContent: 'center' }]}>
        <Text style={{ color: colors.onPrimary, fontSize: fontSize.sm, fontWeight: fontWeight.bold }}>{label}</Text>
      </Animated.View>
    </View>
  );
  return (
    <Stage>
      <MiniCard style={at(20, 14, 240, 152)}>
        <Text style={{ position: 'absolute', left: 16, top: 12, color: colors.text, fontSize: fontSize.lg, fontWeight: fontWeight.bold }}>Maths</Text>
        <Text style={{ position: 'absolute', left: 16, top: 42, color: colors.textMuted, fontSize: fontSize.sm }}>36/48 attended</Text>
      </MiniCard>
      {button(36, '✓ Present', colors.safe, ramp(p, [[0, 0], [0.3, 0], [0.34, 1], [0.62, 1], [0.66, 0], [1, 0]]))}
      {button(144, '✗ Absent', colors.danger, ramp(p, [[0, 0], [1, 0]]))}
      <Finger x={ramp(p, [[0, 210], [0.22, 69], [0.7, 69], [0.9, 210], [1, 210]])} y={ramp(p, [[0, 160], [0.22, 109], [0.7, 109], [0.9, 160], [1, 160]])} press={ramp(p, [[0, 1], [0.29, 1], [0.32, 0.8], [0.38, 1], [0.61, 1], [0.64, 0.8], [0.7, 1], [1, 1]])} />
    </Stage>
  );
}

export function SwipeDemo() {
  const { colors, fontSize, fontWeight, radii } = useTheme();
  const p = useLoop(LOOP);
  return (
    <Stage>
      <View style={[at(164, 58, 96, 64), { backgroundColor: colors.dangerSoft, borderColor: colors.dangerBorder, borderWidth: 1, borderRadius: radii.md, alignItems: 'center', justifyContent: 'center' }]}>
        <Text style={{ color: colors.danger, fontSize: fontSize.sm, fontWeight: fontWeight.bold }}>Delete</Text>
      </View>
      <MiniCard style={[at(20, 58, 240, 64), { padding: 14, justifyContent: 'center', transform: [{ translateX: ramp(p, [[0, 0], [0.25, 0], [0.45, -96], [0.8, -96], [0.95, 0], [1, 0]]) }] }]}>
        <Text style={{ color: colors.text, fontSize: fontSize.lg, fontWeight: fontWeight.bold }}>Physics</Text>
        <Text style={{ color: colors.textMuted, fontSize: fontSize.sm }}>30/40 attended</Text>
      </MiniCard>
      <Finger x={ramp(p, [[0, 213], [0.25, 213], [0.45, 117], [1, 117]])} y={ramp(p, [[0, 73], [1, 73]])} press={ramp(p, [[0, 1], [0.22, 1], [0.26, 0.85], [0.46, 0.85], [0.5, 1], [1, 1]])} opacity={ramp(p, [[0, 0.85], [0.55, 0.85], [0.65, 0], [0.97, 0], [1, 0.85]])} />
    </Stage>
  );
}

export function DragDemo() {
  const { colors, fontSize, fontWeight } = useTheme();
  const p = useLoop(LOOP);
  const row = (top: number, label: string, shift: ReturnType<typeof ramp>, scale?: ReturnType<typeof ramp>) => (
    <MiniCard key={label} style={[at(24, top, 232, 40), { paddingHorizontal: 14, justifyContent: 'center', transform: [{ translateY: shift }, { scale: scale ?? 1 }], zIndex: scale ? 2 : 0 }]}>
      <Text style={{ color: colors.text, fontSize: fontSize.md, fontWeight: fontWeight.bold }}>{label}</Text>
    </MiniCard>
  );
  const none = ramp(p, [[0, 0], [1, 0]]);
  return (
    <Stage>
      {row(18, 'Maths', none)}
      {row(70, 'Physics', ramp(p, [[0, 0], [0.3, 0], [0.55, 52], [0.85, 52], [0.95, 0], [1, 0]]), ramp(p, [[0, 1], [0.22, 1], [0.3, 1.06], [0.85, 1.06], [0.92, 1], [1, 1]]))}
      {row(122, 'Chemistry', ramp(p, [[0, 0], [0.3, 0], [0.55, -52], [0.85, -52], [0.95, 0], [1, 0]]))}
      <Finger x={ramp(p, [[0, 220], [0.15, 123], [0.85, 123], [0.92, 220], [1, 220]])} y={ramp(p, [[0, 160], [0.15, 73], [0.3, 73], [0.55, 125], [0.85, 125], [0.92, 170], [1, 170]])} press={ramp(p, [[0, 1], [0.16, 1], [0.2, 0.8], [0.85, 0.8], [0.9, 1], [1, 1]])} />
    </Stage>
  );
}
