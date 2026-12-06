import { useEffect, useRef, useState } from 'react';
import { Animated, Modal, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { TOUR_STEPS } from '../lib/tour';
import { useTheme } from '../theme/ThemeProvider';
import { Button } from './Button';
import { TourDemoView } from './tour/TourDemoView';

interface FeatureTourProps {
  visible: boolean;
  /** Called on Skip and on the last card's button. */
  onClose: () => void;
}

/** Pop-up cards that show, with a looping animation, where to tap for each feature. */
export function FeatureTour({ visible, onClose }: FeatureTourProps) {
  const { colors, spacing, radii, fontSize, fontWeight, lineHeight, headlineFontFamily } = useTheme();
  const { width } = useWindowDimensions();
  const [index, setIndex] = useState(0);
  const fade = useRef(new Animated.Value(1)).current;
  const step = TOUR_STEPS[index];
  const last = index === TOUR_STEPS.length - 1;

  useEffect(() => {
    if (visible) setIndex(0);
  }, [visible]);

  useEffect(() => {
    fade.setValue(0);
    Animated.timing(fade, { toValue: 1, duration: 180, useNativeDriver: true }).start();
  }, [index, fade]);

  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent navigationBarTranslucent onRequestClose={onClose}>
      <View style={[styles.overlay, { backgroundColor: colors.overlay, padding: spacing.xl }]}>
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.xl, padding: spacing.lg, width: Math.min(width - spacing.xl * 2, 360) }]}>
          <View style={styles.top}>
            <Text style={{ color: colors.textMuted, fontSize: fontSize.xs, fontWeight: fontWeight.bold, letterSpacing: 1.5 }}>{`${index + 1} OF ${TOUR_STEPS.length}`}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Skip the tour" hitSlop={12} onPress={onClose}>
              <Text style={{ color: colors.textMuted, fontSize: fontSize.sm, fontWeight: fontWeight.bold }}>Skip</Text>
            </Pressable>
          </View>

          <Animated.View style={{ opacity: fade, marginTop: spacing.md }}>
            <TourDemoView key={step.id} demo={step.demo} />
            <Text style={{ color: colors.text, fontFamily: headlineFontFamily, fontSize: fontSize.xl, fontWeight: fontWeight.bold, marginTop: spacing.lg }}>{step.title}</Text>
            <Text style={{ color: colors.textMuted, fontSize: fontSize.md, lineHeight: lineHeight.md, marginTop: spacing.sm, minHeight: lineHeight.md * 4 }}>{step.body}</Text>
          </Animated.View>

          <View style={[styles.dots, { columnGap: spacing.sm, marginVertical: spacing.md }]}>
            {TOUR_STEPS.map((s, i) => (
              <View key={s.id} style={{ width: i === index ? 18 : 6, height: 6, borderRadius: 3, backgroundColor: i === index ? colors.primary : colors.border }} />
            ))}
          </View>

          <View style={[styles.buttons, { columnGap: spacing.md }]}>
            {index > 0 ? <Button label="Back" variant="secondary" onPress={() => setIndex(index - 1)} style={styles.flex} /> : null}
            <Button label={last ? 'Get started' : 'Next'} onPress={() => (last ? onClose() : setIndex(index + 1))} style={styles.flex} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  card: { borderWidth: 1 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  dots: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  buttons: { flexDirection: 'row' },
  flex: { flex: 1 },
});
