import { useEffect, useState } from 'react';
import { Keyboard, Pressable, Text, TextInput, View } from 'react-native';

import { normalizeName } from '../lib/profile';
import { useTheme } from '../theme/ThemeProvider';

interface NameFieldProps {
  value: string | null;
  /** Resolves when saved; may throw. */
  onSave: (name: string | null) => Promise<void>;
  onError: () => void;
  onSaved: () => void;
}

/** Tap, type, tap away: the name saves itself. */
export function NameField({ value, onSave, onError, onSaved }: NameFieldProps) {
  const { colors, spacing, radii, fontSize, fontWeight } = useTheme();
  const [text, setText] = useState(value ?? '');

  useEffect(() => setText(value ?? ''), [value]);

  const dirty = normalizeName(text) !== (value ?? null);

  const commit = () => {
    const clean = normalizeName(text);
    setText(clean ?? '');
    if (clean === (value ?? null)) return;
    Keyboard.dismiss();
    onSave(clean).then(onSaved).catch(() => {
      setText(value ?? '');
      onError();
    });
  };

  return (
    <View style={{ marginTop: spacing.lg }}>
      <Text style={{ color: colors.textMuted, fontSize: fontSize.xs, fontWeight: fontWeight.medium, letterSpacing: 1 }}>STUDENT NAME</Text>
      <View style={{ backgroundColor: colors.background, borderColor: colors.border, borderRadius: radii.md, borderWidth: 1, flexDirection: 'row', alignItems: 'center', marginTop: spacing.sm, minHeight: 48, paddingHorizontal: spacing.lg }}>
        <TextInput
          accessibilityLabel="Student name"
          value={text}
          onChangeText={setText}
          onBlur={commit}
          onSubmitEditing={commit}
          maxLength={40}
          returnKeyType="done"
          placeholder="Your name"
          placeholderTextColor={colors.textMuted}
          style={{ flex: 1, color: colors.text, fontSize: fontSize.md, fontWeight: fontWeight.medium, minHeight: 48 }}
        />
        {dirty ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Save name" onPress={commit} style={{ backgroundColor: colors.primary, borderRadius: radii.full, paddingHorizontal: spacing.lg, minHeight: 36, justifyContent: 'center' }}>
            <Text style={{ color: colors.onPrimary, fontSize: fontSize.sm, fontWeight: fontWeight.bold }}>Save</Text>
          </Pressable>
        ) : (
          <Text style={{ color: colors.textMuted, fontSize: fontSize.lg }}>✎</Text>
        )}
      </View>
    </View>
  );
}
