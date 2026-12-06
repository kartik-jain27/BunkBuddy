import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { weekdayName } from '../lib/dates';
import { readTimeInput } from '../lib/input';
import { buildLayout, retimeBlocks, type Block, type BlockDraft } from '../lib/layout';
import { useTheme } from '../theme/ThemeProvider';
import { timeLabel } from './BlockCard';
import { BlockTimeSheet } from './BlockTimeSheet';
import { Button } from './Button';
import { NumberField } from './NumberField';
import { TimeField } from './TimeField';

interface LayoutWizardProps {
  onDone: (blocks: BlockDraft[], days: number[]) => Promise<void>;
  onCancel: () => void;
}

const MAX_CLASSES = 10;

function CountBox({ label, value, onChange }: { label: string; value: number; onChange: (n: number) => void }) {
  const { colors, spacing, radii, fontSize, fontWeight, numberFontFamily } = useTheme();
  const round = (symbol: string, next: number, disabled: boolean, name: string) => (
    <Pressable accessibilityRole="button" accessibilityLabel={`${name} ${label}`} disabled={disabled} onPress={() => onChange(next)} style={[styles.round, { backgroundColor: colors.surface, borderColor: colors.border, opacity: disabled ? 0.35 : 1 }]}>
      <Text style={{ color: colors.text, fontSize: fontSize.xl }}>{symbol}</Text>
    </Pressable>
  );
  return (
    <View style={[styles.countBox, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.xl, padding: spacing.md }]}>
      <Text style={{ color: colors.textMuted, fontSize: fontSize.xs, fontWeight: fontWeight.bold, letterSpacing: 1 }}>{label}</Text>
      <Text style={{ color: colors.text, fontFamily: numberFontFamily, fontSize: 44, fontWeight: fontWeight.bold, marginVertical: spacing.sm }}>{value}</Text>
      <View style={{ flexDirection: 'row', columnGap: spacing.sm }}>
        {round('−', value - 1, value <= 0, 'Fewer')}
        {round('+', value + 1, value >= MAX_CLASSES, 'More')}
      </View>
    </View>
  );
}

export function LayoutWizard({ onDone, onCancel }: LayoutWizardProps) {
  const { colors, spacing, radii, fontSize, fontWeight, headlineFontFamily } = useTheme();
  const [step, setStep] = useState<'counts' | 'timing' | 'preview'>('counts');
  const [before, setBefore] = useState(4);
  const [after, setAfter] = useState(2);
  const [days, setDays] = useState<number[]>([1, 2, 3, 4, 5]);
  const [firstStart, setFirstStart] = useState('');
  const [classLength, setClassLength] = useState('');
  const [halt, setHalt] = useState('');
  const [lunch, setLunch] = useState('');
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [editing, setEditing] = useState<number | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const toggleDay = (day: number) => setDays((d) => (d.includes(day) ? d.filter((x) => x !== day) : [...d, day].sort((a, b) => a - b)));
  const hasLunch = before > 0 && after > 0;

  const preview = () => {
    const result = buildLayout({
      before,
      after,
      firstStart: readTimeInput(firstStart) ?? '',
      classMinutes: Number(classLength),
      haltMinutes: halt === '' ? 0 : Number(halt),
      lunchMinutes: hasLunch ? (lunch === '' ? 0 : Number(lunch)) : 0,
    });
    if (!result.ok) {
      setMessage(result.message);
      return;
    }
    setMessage(null);
    setBlocks(result.blocks.map((b, i) => ({ ...b, id: `draft-${i}`, position: i })));
    setStep('preview');
  };

  const save = async () => {
    setSaving(true);
    try {
      await onDone(blocks.map(({ kind, start, end }) => ({ kind, start, end })), days);
    } catch {
      setMessage("Couldn't save. Try again.");
      setSaving(false);
    }
  };

  const applyTime = (start: string, end: string, moveRest: boolean) => {
    if (editing === null) return;
    const next = retimeBlocks(blocks, editing, start, end, moveRest);
    setMessage(next ? null : "Those times don't fit in one day.");
    if (next) setBlocks(next);
    setEditing(null);
  };

  const title = step === 'counts' ? 'How is your day split?' : step === 'timing' ? 'When do classes run?' : 'Check the times';
  let classNo = 0;

  return (
    <View style={{ marginTop: spacing.lg }}>
      <Text style={{ color: colors.text, fontFamily: headlineFontFamily, fontSize: fontSize.xl, fontWeight: fontWeight.bold }}>{title}</Text>

      {step === 'counts' ? (
        <View>
          <View style={[styles.countsRow, { marginTop: spacing.lg, columnGap: spacing.sm }]}>
            <CountBox label="BEFORE LUNCH" value={before} onChange={setBefore} />
            <View style={[styles.lunchBand, { backgroundColor: colors.primarySoft, borderRadius: radii.lg }]}>
              <Text style={{ color: colors.primary, fontSize: fontSize.xs, fontWeight: fontWeight.bold, letterSpacing: 1 }}>LUNCH</Text>
            </View>
            <CountBox label="AFTER LUNCH" value={after} onChange={setAfter} />
          </View>
          <Text style={{ color: colors.textMuted, fontSize: fontSize.sm, fontWeight: fontWeight.semibold, marginTop: spacing.xl }}>Days with classes</Text>
          <View style={[styles.dayRow, { marginTop: spacing.sm, columnGap: spacing.sm }]}>
            {[1, 2, 3, 4, 5, 6, 7].map((d) => {
              const on = days.includes(d);
              return (
                <Pressable key={d} accessibilityRole="button" accessibilityState={{ selected: on }} accessibilityLabel={weekdayName(d)} onPress={() => toggleDay(d)} style={[styles.dayChip, { backgroundColor: on ? colors.primary : colors.surface, borderColor: on ? colors.primary : colors.border }]}>
                  <Text style={{ color: on ? colors.onPrimary : colors.textMuted, fontSize: fontSize.xs, fontWeight: fontWeight.bold }}>{weekdayName(d).slice(0, 3).toUpperCase()}</Text>
                </Pressable>
              );
            })}
          </View>
          {message ? <Text style={{ color: colors.danger, marginTop: spacing.md }}>{message}</Text> : null}
          <Button label="Next" onPress={() => (before + after < 1 ? setMessage('Add at least one class.') : days.length === 0 ? setMessage('Pick at least one day.') : (setMessage(null), setStep('timing')))} style={{ marginTop: spacing.xl }} />
          <Button label="Cancel" variant="ghost" onPress={onCancel} />
        </View>
      ) : null}

      {step === 'timing' ? (
        <View style={{ rowGap: spacing.md, marginTop: spacing.lg }}>
          <View style={{ flexDirection: 'row', columnGap: spacing.md }}>
            <TimeField label="First class starts" value={firstStart} onChangeText={setFirstStart} autoFocus />
            <NumberField label="Class length (min)" value={classLength} onChangeText={setClassLength} />
          </View>
          <View style={{ flexDirection: 'row', columnGap: spacing.md }}>
            <NumberField label="Halt between classes (min)" value={halt} onChangeText={setHalt} />
            {hasLunch ? <NumberField label="Lunch length (min)" value={lunch} onChangeText={setLunch} /> : <View style={{ flex: 1 }} />}
          </View>
          <Text style={{ color: colors.textMuted, fontSize: fontSize.sm }}>Leave the halt empty if there is no break between classes. You can change any time on the next screen.</Text>
          {message ? <Text style={{ color: colors.danger }}>{message}</Text> : null}
          <Button label="See my day" onPress={preview} />
          <Button label="Back" variant="ghost" onPress={() => { setMessage(null); setStep('counts'); }} />
        </View>
      ) : null}

      {step === 'preview' ? (
        <View style={{ marginTop: spacing.md }}>
          <Text style={{ color: colors.textMuted, fontSize: fontSize.sm, marginBottom: spacing.md }}>Tap any time to change it.</Text>
          {blocks.map((block, index) => {
            const isLunch = block.kind === 'lunch';
            if (!isLunch) classNo += 1;
            return (
              <View key={block.id} style={[styles.previewRow, { marginBottom: spacing.sm }]}>
                <Pressable accessibilityRole="button" accessibilityLabel={`${timeLabel(block.start)} to ${timeLabel(block.end)}. Change time.`} onPress={() => setEditing(index)} style={styles.previewTime}>
                  <Text style={{ color: colors.text, fontSize: fontSize.sm, fontWeight: fontWeight.bold }}>{timeLabel(block.start)}</Text>
                  <Text style={{ color: colors.textMuted, fontSize: fontSize.xs }}>{timeLabel(block.end)}</Text>
                </Pressable>
                <View style={[styles.previewBar, { backgroundColor: isLunch ? colors.primarySoft : colors.surface, borderColor: isLunch ? colors.safeBorder : colors.border, borderRadius: radii.lg, minHeight: isLunch ? 40 : 52 }]}>
                  <Text style={{ color: isLunch ? colors.primary : colors.text, fontSize: fontSize.md, fontWeight: fontWeight.semibold, letterSpacing: isLunch ? 1.5 : 0 }}>{isLunch ? 'LUNCH' : `Class ${classNo}`}</Text>
                </View>
              </View>
            );
          })}
          {message ? <Text style={{ color: colors.danger, marginTop: spacing.sm }}>{message}</Text> : null}
          <Button label="Save timetable" loading={saving} onPress={save} style={{ marginTop: spacing.lg }} />
          <Button label="Back" variant="ghost" onPress={() => { setMessage(null); setStep('timing'); }} />
        </View>
      ) : null}

      <BlockTimeSheet block={editing === null ? null : blocks[editing] ?? null} hasLater={editing !== null && editing < blocks.length - 1} onClose={() => setEditing(null)} onSave={applyTime} />
    </View>
  );
}

const styles = StyleSheet.create({
  countsRow: { flexDirection: 'row', alignItems: 'stretch' },
  countBox: { flex: 1, alignItems: 'center', borderWidth: 1 },
  round: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  lunchBand: { width: 56, alignItems: 'center', justifyContent: 'center' },
  dayRow: { flexDirection: 'row' },
  dayChip: { flex: 1, minHeight: 44, borderWidth: 1, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  previewRow: { flexDirection: 'row', alignItems: 'center' },
  previewTime: { width: 62, minHeight: 48, justifyContent: 'center' },
  previewBar: { flex: 1, borderWidth: 1, justifyContent: 'center', paddingHorizontal: 16 },
});
