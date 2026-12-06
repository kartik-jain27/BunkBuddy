import 'expo-router/entry';
import { TurboModuleRegistry } from 'react-native';

// The widget's native code exists only in a real build, not in Expo Go or on iOS.
if (TurboModuleRegistry.get('AndroidWidget')) {
  require('./src/widget/register');
}
