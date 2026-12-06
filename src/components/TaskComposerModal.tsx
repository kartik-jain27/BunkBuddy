import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '../theme/ThemeProvider';
import { TaskComposer } from './TaskComposer';
import { useSheetKeyboardInset } from './useSheetKeyboardInset';

interface TaskComposerModalProps {
  visible: boolean;
  subjects: ReadonlyArray<{ id: string; name: string }>;
  todayKey: string;
  initialSubjectId?: string | null;
  onAdd: (title: string, dueDate: string | null, subjectId: string | null) => Promise<boolean>;
  onClose: () => void;
}

/**
 * Hosts the composer in a transparent Modal so the same keyboard handling as the
 * bottom sheets applies: the bar always sits fully above the keyboard.
 */
export function TaskComposerModal({ visible, subjects, todayKey, initialSubjectId, onAdd, onClose }: TaskComposerModalProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { onRootLayout, androidKeyboardShift } = useSheetKeyboardInset(visible);

  const composer = (
    <View style={{ backgroundColor: colors.surface, paddingBottom: Platform.OS === 'android' && androidKeyboardShift > 0 ? 0 : insets.bottom }}>
      <TaskComposer subjects={subjects} todayKey={todayKey} initialSubjectId={initialSubjectId} onAdd={onAdd} onClose={onClose} />
    </View>
  );

  return (
    <Modal visible={visible} transparent animationType="fade" presentationStyle="overFullScreen" statusBarTranslucent navigationBarTranslucent onRequestClose={onClose}>
      <View style={styles.fill} onLayout={onRootLayout}>
        <Pressable accessible={false} importantForAccessibility="no" onPress={onClose} style={StyleSheet.absoluteFill} />
        {Platform.OS === 'ios' ? (
          <KeyboardAvoidingView behavior="padding" style={[styles.fill, styles.bottom]} pointerEvents="box-none">
            {composer}
          </KeyboardAvoidingView>
        ) : (
          <View style={[styles.fill, styles.bottom, { paddingBottom: androidKeyboardShift }]} pointerEvents="box-none">
            {composer}
          </View>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  bottom: { justifyContent: 'flex-end' },
});
