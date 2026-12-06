import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';

import { readTimeInput } from '../lib/input';
import { timeToMinutes } from '../lib/dates';
import type { Block } from '../lib/layout';
import { useTheme } from '../theme/ThemeProvider';
import { BottomSheet } from './BottomSheet';
import { Button } from './Button';
import { TimeField } from './TimeField';

interface BlockTimeSheetProps {
  block: Block | null;
  /** True when blocks come after this one, so "move the rest" is a real choice. */
  hasLater: boolean;
  onClose: () => void;
  onSave: (start: string, end: string, moveRest: boolean) => void;
}

/** Edit one block's start and end. If later blocks exist and the end moved, ask whether they follow. */
export function BlockTimeSheet({ block, hasLater, onClose, onSave }: BlockTimeSheetProps) {
  const { colors, spacing, fontSize } = useTheme();
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [asking, setAsking] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!block) return;
    setStart(block.start);
    setEnd(block.end);
    setAsking(false);
    setMessage(null);
  }, [block]);

  const submit = () => {
    if (!block) return;
    const s = readTimeInput(start);
    const e = readTimeInput(end);
    if (!s || !e) {
      setMessage('Enter both times like 09:30.');
      return;
    }
    if (timeToMinutes(e) <= timeToMinutes(s)) {
      setMessage('The end time must be after the start time.');
      return;
    }
    if (hasLater && e !== block.end) {
      setMessage(null);
      setAsking(true);
      return;
    }
    onSave(s, e, false);
  };

  return (
    <BottomSheet visible={block !== null} onClose={onClose} title={block?.kind === 'lunch' ? 'Lunch time' : 'Class time'}>
      {asking ? (
        <View style={{ rowGap: spacing.md }}>
          <Text style={{ color: colors.text, fontSize: fontSize.md }}>Move the later classes and lunch by the same amount?</Text>
          <Button label="Move the rest" onPress={() => onSave(start, end, true)} />
          <Button label="Only this one" variant="secondary" onPress={() => onSave(start, end, false)} />
        </View>
      ) : (
        <View style={{ rowGap: spacing.md }}>
          <View style={{ flexDirection: 'row', columnGap: spacing.md }}>
            <TimeField label="Starts" value={start} onChangeText={setStart} autoFocus />
            <TimeField label="Ends" value={end} onChangeText={setEnd} />
          </View>
          <Text style={{ color: colors.textMuted, fontSize: fontSize.sm }}>This time applies to every day.</Text>
          {message ? <Text style={{ color: colors.danger, fontSize: fontSize.sm }}>{message}</Text> : null}
          <Button label="Save" onPress={submit} />
        </View>
      )}
    </BottomSheet>
  );
}
