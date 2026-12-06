import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Constants from 'expo-constants';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppBottomNav } from '../src/components/AppBottomNav';
import { AppHeader } from '../src/components/AppHeader';
import { Card } from '../src/components/Card';
import { FeatureTour } from '../src/components/FeatureTour';
import { ConfirmSheet } from '../src/components/ConfirmSheet';
import { NameField } from '../src/components/NameField';
import { useSnackbar } from '../src/components/Snackbar';
import { TargetSlider } from '../src/components/TargetSlider';
import { useProfile } from '../src/hooks/useProfile';
import { useSemesterReset } from '../src/hooks/useSemesterReset';
import { isEmptyReset, resetMessage, type ResetCounts } from '../src/lib/resetSummary';
import { useTheme } from '../src/theme/ThemeProvider';

const TARGET_CHOICES = [65, 70, 75, 80, 85];

export default function SettingsScreen() {
  const { colors, spacing, radii, fontSize, fontWeight, numberFontFamily, headlineFontFamily } = useTheme();
  const { show } = useSnackbar();
  const { profile, updateProfile, error } = useProfile();
  const { loadSummary, reset } = useSemesterReset();
  const [preview, setPreview] = useState<number | null>(null);
  const [tourOpen, setTourOpen] = useState(false);
  const [counts, setCounts] = useState<ResetCounts | null>(null);
  const target = profile?.targetPct ?? 75;
  const shown = preview ?? target;
  const version = Constants.expoConfig?.version;
  const card = [styles.cardShadow, { marginTop: spacing.lg, shadowColor: colors.primary }];

  const saveTarget = (value: number) => {
    setPreview(value);
    updateProfile({ targetPct: value }).catch(() => {
      setPreview(null);
      show({ message: "Couldn't save the target. Try again." });
    });
  };

  useEffect(() => {
    if (preview !== null && profile?.targetPct === preview) setPreview(null);
  }, [preview, profile?.targetPct]);

  const askReset = () => {
    loadSummary()
      .then((summary) => (isEmptyReset(summary) ? show({ message: 'Nothing to reset yet.' }) : setCounts(summary)))
      .catch(() => show({ message: "Couldn't check your data. Try again." }));
  };

  const confirmReset = () => {
    setCounts(null);
    reset().then(() => show({ message: 'Semester data deleted.' })).catch(() => show({ message: "Couldn't reset. Try again." }));
  };

  return (
    <SafeAreaView style={[styles.fill, { backgroundColor: colors.background }]} edges={['top']}>
      <AppHeader />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: spacing.xl, paddingBottom: spacing.xxl + 72 }} showsVerticalScrollIndicator={false}>
        <Text style={{ color: colors.textMuted, fontSize: fontSize.xs, fontWeight: fontWeight.bold, letterSpacing: 1.8 }}>MAKE IT YOURS</Text>
        <Text style={{ color: colors.text, fontFamily: headlineFontFamily, fontSize: fontSize.display, fontWeight: fontWeight.bold, marginTop: spacing.xs }}>Settings</Text>

        <Card style={card}>
          <Text style={{ color: colors.text, fontFamily: headlineFontFamily, fontSize: fontSize.lg, fontWeight: fontWeight.bold }}>Your details</Text>
          <NameField value={profile?.displayName ?? null} onSave={(name) => updateProfile({ displayName: name })} onError={() => show({ message: "Couldn't save your name. Try again." })} onSaved={() => show({ message: 'Name saved.' })} />
        </Card>

        <Card style={card}>
          <View style={styles.targetHeader}>
            <Text style={{ color: colors.text, fontFamily: headlineFontFamily, fontSize: fontSize.xl, fontWeight: fontWeight.bold }}>Attendance target</Text>
            <Text style={{ color: colors.primary, fontFamily: numberFontFamily, fontSize: fontSize.hero, fontWeight: fontWeight.bold }}>{shown}%</Text>
          </View>
          <Text style={{ color: colors.textMuted, fontSize: fontSize.sm, lineHeight: 20, marginTop: spacing.md }}>Your college's minimum. Every skip / attend count follows this.</Text>
          <View style={{ marginTop: spacing.lg }}>
            <TargetSlider value={shown} onPreview={setPreview} onCommit={saveTarget} />
          </View>
          <View style={styles.targetChoices}>
            {TARGET_CHOICES.map((value) => {
              const active = shown === value;
              return (
                <Pressable key={value} accessibilityRole="button" accessibilityState={{ selected: active }} onPress={() => saveTarget(value)} style={[styles.choice, { backgroundColor: active ? colors.primary : colors.background, borderColor: active ? colors.primary : colors.border, borderRadius: radii.full }]}>
                  <Text style={{ color: active ? colors.onPrimary : colors.primary, fontSize: fontSize.sm, fontWeight: fontWeight.medium }}>{value}%</Text>
                </Pressable>
              );
            })}
          </View>
        </Card>

        <Card style={card}>
          <Text style={{ color: colors.text, fontFamily: headlineFontFamily, fontSize: fontSize.xl, fontWeight: fontWeight.bold }}>Help</Text>
          <Text style={{ color: colors.textMuted, fontSize: fontSize.sm, lineHeight: 20, marginTop: spacing.sm }}>Not sure how to delete a subject or mark a class? Watch the short walkthrough again.</Text>
          <Pressable accessibilityRole="button" onPress={() => setTourOpen(true)} style={[styles.tourButton, { backgroundColor: colors.primary, borderRadius: radii.full }]}>
            <Text style={{ color: colors.onPrimary, fontSize: fontSize.sm, fontWeight: fontWeight.bold }}>Show the walkthrough</Text>
          </Pressable>
        </Card>

        <Card style={card}>
          <Text style={{ color: colors.text, fontFamily: headlineFontFamily, fontSize: fontSize.xl, fontWeight: fontWeight.bold }}>New semester</Text>
          <Text style={{ color: colors.textMuted, fontSize: fontSize.sm, lineHeight: 20, marginTop: spacing.sm }}>Start fresh: deletes your subjects, marks, tasks and holidays. Your name, target and timetable structure stay.</Text>
          <Pressable accessibilityRole="button" onPress={askReset} style={[styles.resetButton, { backgroundColor: colors.dangerSoft, borderColor: colors.dangerBorder, borderRadius: radii.full }]}>
            <Text style={{ color: colors.danger, fontSize: fontSize.sm, fontWeight: fontWeight.medium }}>Reset Semester Data</Text>
          </Pressable>
        </Card>

        {error ? <Text style={{ color: colors.danger, fontSize: fontSize.xs, marginTop: spacing.md, textAlign: 'center' }}>{error}</Text> : null}
        {version ? <Text style={{ color: colors.textMuted, fontSize: fontSize.xs, marginTop: spacing.xl, textAlign: 'center' }}>{`BunkBuddy v${version}`}</Text> : null}
      </ScrollView>

      <FeatureTour visible={tourOpen} onClose={() => setTourOpen(false)} />
      <ConfirmSheet visible={counts !== null} title="Delete semester data?" message={counts ? resetMessage(counts) : ''} confirmLabel="Delete everything" onConfirm={confirmReset} onCancel={() => setCounts(null)} />
      <AppBottomNav />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  cardShadow: { shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.09, shadowRadius: 12, elevation: 4 },
  targetHeader: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  targetChoices: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 16 },
  choice: { borderWidth: 1, paddingHorizontal: 12, paddingVertical: 8, minHeight: 40, justifyContent: 'center' },
  tourButton: { alignSelf: 'center', alignItems: 'center', justifyContent: 'center', marginTop: 16, minHeight: 44, minWidth: 200, paddingHorizontal: 24 },
  resetButton: { alignSelf: 'center', alignItems: 'center', borderWidth: 1, justifyContent: 'center', marginTop: 16, minHeight: 44, minWidth: 160, paddingHorizontal: 24, paddingVertical: 10 },
});
