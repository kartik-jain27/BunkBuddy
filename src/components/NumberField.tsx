import { Text, TextInput, View } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';

interface NumberFieldProps {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
}

export function NumberField({ label, value, onChangeText }: NumberFieldProps) {
  const { colors, spacing, radii, fontSize } = useTheme();
  return (
    <View style={{ flex: 1 }}>
      <Text style={{ color: colors.textMuted, fontSize: fontSize.sm, fontWeight: '600' }}>{label}</Text>
      <TextInput keyboardType="number-pad" value={value} onChangeText={onChangeText} placeholder="0" placeholderTextColor={colors.textMuted} style={{ color: colors.text, backgroundColor: colors.surfaceMuted, borderColor: colors.border, borderRadius: radii.md, borderWidth: 1, minHeight: 48, paddingHorizontal: spacing.md, fontSize: fontSize.md, marginTop: spacing.xs }} />
    </View>
  );
}
