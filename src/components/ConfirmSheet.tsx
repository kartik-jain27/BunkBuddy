import { Pressable, Text, View } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';
import { BottomSheet } from './BottomSheet';
import { Button } from './Button';

interface ConfirmSheetProps {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}

/** App-styled replacement for the system alert. The confirm button is red. */
export function ConfirmSheet({ visible, title, message, confirmLabel, onConfirm, onCancel }: ConfirmSheetProps) {
  const { colors, spacing, radii, fontSize, fontWeight, lineHeight, layout } = useTheme();
  return (
    <BottomSheet visible={visible} onClose={onCancel} title={title}>
      <Text style={{ color: colors.textMuted, fontSize: fontSize.md, lineHeight: lineHeight.md }}>{message}</Text>
      <View style={{ rowGap: spacing.sm, marginTop: spacing.sm }}>
        <Pressable accessibilityRole="button" onPress={onConfirm} style={({ pressed }) => ({ backgroundColor: colors.danger, borderRadius: radii.full, minHeight: layout.minTouchTarget, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.8 : 1 })}>
          <Text style={{ color: colors.onPrimary, fontSize: fontSize.md, fontWeight: fontWeight.bold }}>{confirmLabel}</Text>
        </Pressable>
        <Button label="Cancel" variant="secondary" onPress={onCancel} />
      </View>
    </BottomSheet>
  );
}
