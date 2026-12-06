import { Text, TextInput, View } from 'react-native';

import { formatTimeInput } from '../lib/input';
import { useTheme } from '../theme/ThemeProvider';

interface TimeFieldProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  invalid?: boolean;
  autoFocus?: boolean;
}

/** Type digits, get HH:MM (24-hour). No native picker. */
export function TimeField({ label, value, onChangeText, invalid = false, autoFocus = false }: TimeFieldProps) {
  const { colors, spacing, radii, fontSize, fontWeight } = useTheme();
  return (
    <View style={{ flex: 1 }}>
      <Text style={{ color: colors.textMuted, fontSize: fontSize.sm, fontWeight: fontWeight.semibold }}>{label}</Text>
      <TextInput
        accessibilityLabel={`${label}, hours and minutes`}
        autoFocus={autoFocus}
        keyboardType="number-pad"
        maxLength={5}
        value={value}
        onChangeText={(text) => onChangeText(formatTimeInput(text))}
        placeholder="09:30"
        placeholderTextColor={colors.textMuted}
        style={{ color: colors.text, backgroundColor: colors.surfaceMuted, borderColor: invalid ? colors.danger : colors.border, borderRadius: radii.md, borderWidth: 1, minHeight: 48, paddingHorizontal: spacing.md, fontSize: fontSize.md, marginTop: spacing.xs }}
      />
    </View>
  );
}
