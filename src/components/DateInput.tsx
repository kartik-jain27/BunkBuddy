import { TextInput } from 'react-native';

import { formatDateInput } from '../lib/input';
import { useTheme } from '../theme/ThemeProvider';

interface DateInputProps {
  value: string;
  onChangeText: (text: string) => void;
  invalid?: boolean;
  autoFocus?: boolean;
}

/** Type digits, get YYYY-MM-DD. No native picker. */
export function DateInput({ value, onChangeText, invalid = false, autoFocus = false }: DateInputProps) {
  const { colors, spacing, radii, fontSize } = useTheme();
  return (
    <TextInput
      accessibilityLabel="Due date, year month day"
      autoFocus={autoFocus}
      keyboardType="number-pad"
      maxLength={10}
      value={value}
      onChangeText={(text) => onChangeText(formatDateInput(text))}
      placeholder="YYYY-MM-DD"
      placeholderTextColor={colors.textMuted}
      style={{ color: colors.text, backgroundColor: colors.surfaceMuted, borderColor: invalid ? colors.danger : colors.border, borderRadius: radii.md, borderWidth: 1, minHeight: 44, paddingHorizontal: spacing.md, fontSize: fontSize.md }}
    />
  );
}
