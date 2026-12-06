import { Animated, Text, View } from 'react-native';

import { useTheme } from '../../theme/ThemeProvider';
import { at, Finger, MiniCard, ramp, Stage, useLoop } from './demoKit';

const LOOP = 4200;

export function MenuDemo() {
  const { colors, fontSize, fontWeight } = useTheme();
  const p = useLoop(LOOP);
  return (
    <Stage>
      <MiniCard style={[at(20, 14, 240, 64), { padding: 14, justifyContent: 'center' }]}>
        <Text style={{ color: colors.text, fontSize: fontSize.lg, fontWeight: fontWeight.bold }}>Maths</Text>
        <Text style={{ color: colors.textMuted, fontSize: fontSize.sm }}>36/48 attended</Text>
        <Text style={{ position: 'absolute', right: 14, top: 16, color: colors.textMuted, fontSize: fontSize.xl, fontWeight: fontWeight.bold }}>⋮</Text>
      </MiniCard>
      <MiniCard style={[at(96, 72, 164, 84), { paddingHorizontal: 12, justifyContent: 'space-around', opacity: ramp(p, [[0, 0], [0.3, 0], [0.38, 1], [0.85, 1], [0.92, 0], [1, 0]]), transform: [{ translateY: ramp(p, [[0, -6], [0.3, -6], [0.38, 0], [1, 0]]) }] }]}>
        <Text style={{ color: colors.text, fontSize: fontSize.sm }}>Undo last mark</Text>
        <Text style={{ color: colors.text, fontSize: fontSize.sm, fontWeight: fontWeight.bold }}>Edit attended & occurred</Text>
      </MiniCard>
      <Finger x={ramp(p, [[0, 150], [0.22, 222], [0.42, 222], [0.6, 150], [0.85, 150], [0.92, 230], [1, 230]])} y={ramp(p, [[0, 150], [0.22, 29], [0.42, 29], [0.6, 109], [0.85, 109], [0.92, 160], [1, 160]])} press={ramp(p, [[0, 1], [0.25, 1], [0.28, 0.8], [0.34, 1], [0.6, 1], [0.64, 0.8], [0.7, 1], [1, 1]])} />
    </Stage>
  );
}

export function WeekDemo() {
  const { colors, fontSize, fontWeight, radii, numberFontFamily } = useTheme();
  const p = useLoop(LOOP);
  const before = ramp(p, [[0, 1], [0.42, 1], [0.52, 0], [0.85, 0], [0.95, 1], [1, 1]]);
  const after = ramp(p, [[0, 0], [0.42, 0], [0.52, 1], [0.85, 1], [0.95, 0], [1, 0]]);
  const glass = (tone: string, soft: string, glyph: string, left: number) => (
    <View style={[at(left, 13, 28, 28), { borderWidth: 1, borderColor: tone, backgroundColor: soft, borderRadius: radii.sm, alignItems: 'center', justifyContent: 'center' }]}>
      <Text style={{ color: tone, fontSize: fontSize.sm, fontWeight: fontWeight.bold }}>{glyph}</Text>
    </View>
  );
  return (
    <Stage>
      <MiniCard style={at(20, 20, 240, 54)}>
        <View style={[at(10, 8, 52, 36), { backgroundColor: colors.surfaceMuted, borderRadius: radii.sm, alignItems: 'center', justifyContent: 'center' }]}>
          <Text style={{ color: colors.primary, fontFamily: numberFontFamily, fontSize: 11, fontWeight: fontWeight.bold }}>9:30</Text>
          <Text style={{ color: colors.primary, fontFamily: numberFontFamily, fontSize: 11 }}>10:20</Text>
        </View>
        <Animated.Text style={[at(74, 16), { opacity: before, color: colors.primary, fontSize: fontSize.md, fontWeight: fontWeight.semibold }]}>+ Add subject</Animated.Text>
        <Animated.View style={[at(0, 0, 238, 52), { opacity: after }]}>
          <Text style={[at(74, 14), { color: colors.text, fontSize: fontSize.lg, fontWeight: fontWeight.bold }]}>Python</Text>
          {glass(colors.safe, colors.safeSoft, '✓', 164)}
          {glass(colors.danger, colors.dangerSoft, '✗', 198)}
        </Animated.View>
      </MiniCard>
      <Text style={[at(20, 92, 240), { textAlign: 'center', color: colors.textMuted, fontSize: 11, fontWeight: fontWeight.bold, letterSpacing: 1.5 }]}>LUNCH · 1:25 – 2:25</Text>
      <MiniCard style={[at(20, 118, 240, 44), { paddingHorizontal: 84, justifyContent: 'center' }]}>
        <Text style={{ color: colors.textMuted, fontSize: fontSize.md, fontStyle: 'italic' }}>Free lecture</Text>
      </MiniCard>
      <Finger x={ramp(p, [[0, 220], [0.25, 103], [0.5, 103], [0.7, 220], [1, 220]])} y={ramp(p, [[0, 150], [0.25, 36], [0.5, 36], [0.7, 150], [1, 150]])} press={ramp(p, [[0, 1], [0.32, 1], [0.36, 0.8], [0.43, 1], [1, 1]])} />
    </Stage>
  );
}

export function TasksDemo() {
  const { colors, fontSize, fontWeight, radii } = useTheme();
  const p = useLoop(LOOP);
  const chip = (left: number, width: number, label: string, active: ReturnType<typeof ramp>) => (
    <View style={[at(left, 16, width, 34), { borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, borderRadius: radii.full, alignItems: 'center', justifyContent: 'center' }]}>
      <Text style={{ color: colors.textMuted, fontSize: 12, fontWeight: fontWeight.bold, letterSpacing: 1 }}>{label}</Text>
      <Animated.View style={[at(-1, -1, width, 34), { opacity: active, backgroundColor: colors.text, borderRadius: radii.full, alignItems: 'center', justifyContent: 'center' }]}>
        <Text style={{ color: colors.inverseText, fontSize: 12, fontWeight: fontWeight.bold, letterSpacing: 1 }}>{label}</Text>
      </Animated.View>
    </View>
  );
  const task = (top: number, title: string, opacity?: ReturnType<typeof ramp>) => (
    <MiniCard style={[at(20, top, 240, 44), { paddingHorizontal: 14, justifyContent: 'center', opacity: opacity ?? 1 }]}>
      <Text style={{ color: colors.text, fontSize: fontSize.md, fontWeight: fontWeight.bold }}>{title}</Text>
    </MiniCard>
  );
  return (
    <Stage>
      {chip(20, 54, 'ALL', ramp(p, [[0, 1], [0.3, 1], [0.38, 0], [0.85, 0], [0.92, 1], [1, 1]]))}
      {chip(82, 72, 'DBMS', ramp(p, [[0, 0], [0.3, 0], [0.38, 1], [0.85, 1], [0.92, 0], [1, 0]]))}
      {chip(162, 54, 'OS', ramp(p, [[0, 0], [1, 0]]))}
      {task(72, 'DBMS lab record')}
      {task(124, 'OS assignment 2', ramp(p, [[0, 1], [0.38, 1], [0.5, 0], [0.85, 0], [0.92, 1], [1, 1]]))}
      <Finger x={ramp(p, [[0, 220], [0.25, 99], [0.5, 99], [0.7, 220], [1, 220]])} y={ramp(p, [[0, 150], [0.25, 22], [0.5, 22], [0.7, 150], [1, 150]])} press={ramp(p, [[0, 1], [0.3, 1], [0.34, 0.8], [0.41, 1], [1, 1]])} />
    </Stage>
  );
}

export function TargetDemo() {
  const { colors, fontSize, fontWeight, numberFontFamily } = useTheme();
  const p = useLoop(LOOP);
  const fill = ramp(p, [[0, 120], [0.25, 120], [0.6, 192], [0.85, 192], [0.95, 120], [1, 120]]);
  const leftOffset = ramp(p, [[0, -120], [0.25, -120], [0.6, -48], [0.85, -48], [0.95, -120], [1, -120]]);
  const number = (text: string, opacity: ReturnType<typeof ramp>) => (
    <Animated.Text style={[at(20, 20), { opacity, color: colors.primary, fontFamily: numberFontFamily, fontSize: 44, fontWeight: fontWeight.bold }]}>{text}</Animated.Text>
  );
  return (
    <Stage>
      {number('65%', ramp(p, [[0, 1], [0.4, 1], [0.5, 0], [0.85, 0], [0.92, 1], [1, 1]]))}
      {number('80%', ramp(p, [[0, 0], [0.4, 0], [0.5, 1], [0.85, 1], [0.92, 0], [1, 0]]))}
      <Text style={[at(20, 82), { color: colors.textMuted, fontSize: fontSize.sm }]}>Attendance target</Text>
      <View style={[at(20, 112, 240, 8), { backgroundColor: colors.border, borderRadius: 4, overflow: 'hidden' }]}>
        <Animated.View style={{ width: 240, height: 8, backgroundColor: colors.primary, transform: [{ translateX: leftOffset }] }} />
      </View>
      <Animated.View style={[at(8, 106, 20, 20), { backgroundColor: colors.primary, borderColor: colors.surface, borderWidth: 2, borderRadius: 10, transform: [{ translateX: fill }] }]} />
      <Finger x={ramp(p, [[0, 230], [0.2, 123], [0.25, 123], [0.6, 195], [0.85, 195], [0.92, 230], [1, 230]])} y={ramp(p, [[0, 170], [0.2, 96], [0.85, 96], [0.92, 170], [1, 170]])} press={ramp(p, [[0, 1], [0.22, 1], [0.26, 0.8], [0.62, 0.8], [0.66, 1], [1, 1]])} />
    </Stage>
  );
}
