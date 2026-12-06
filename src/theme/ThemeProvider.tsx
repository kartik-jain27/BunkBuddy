import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import Storage from 'expo-sqlite/kv-store';
import { Newsreader_400Regular } from '@expo-google-fonts/newsreader/400Regular';
import { Newsreader_400Regular_Italic } from '@expo-google-fonts/newsreader/400Regular_Italic';
import { Newsreader_500Medium } from '@expo-google-fonts/newsreader/500Medium';
import { Newsreader_600SemiBold } from '@expo-google-fonts/newsreader/600SemiBold';
import { Newsreader_700Bold } from '@expo-google-fonts/newsreader/700Bold';
import { Newsreader_800ExtraBold } from '@expo-google-fonts/newsreader/800ExtraBold';
import { useFonts as useNewsreaderFonts } from '@expo-google-fonts/newsreader/useFonts';
import { PlusJakartaSans_400Regular } from '@expo-google-fonts/plus-jakarta-sans/400Regular';
import { PlusJakartaSans_500Medium } from '@expo-google-fonts/plus-jakarta-sans/500Medium';
import { PlusJakartaSans_600SemiBold } from '@expo-google-fonts/plus-jakarta-sans/600SemiBold';
import { PlusJakartaSans_700Bold } from '@expo-google-fonts/plus-jakarta-sans/700Bold';
import { useFonts as useJakartaFonts } from '@expo-google-fonts/plus-jakarta-sans/useFonts';

import { blendColors, easeInOut } from './blend';
import {
  darkTheme,
  lightTheme,
  parseThemeMode,
  resolveColorScheme,
  type AppTheme,
  type ThemeMode,
} from './tokens';

const FADE_MS = 160;
const MODE_KEY = 'bunkbuddy.themeMode';

function readSavedMode(): ThemeMode | undefined {
  try {
    return parseThemeMode(Storage.getItemSync(MODE_KEY));
  } catch {
    return undefined;
  }
}

interface ThemeContextValue extends AppTheme {
  /** What the user picked. */
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

interface ThemeProviderProps {
  children: ReactNode;
  /** Defaults to following the system. Useful for previews. */
  initialMode?: ThemeMode;
}

export function ThemeProvider({ children, initialMode = 'system' }: ThemeProviderProps) {
  const [newsreaderLoaded] = useNewsreaderFonts({
    Newsreader_400Regular,
    Newsreader_400Regular_Italic,
    Newsreader_500Medium,
    Newsreader_600SemiBold,
    Newsreader_700Bold,
    Newsreader_800ExtraBold,
  });
  const [jakartaLoaded] = useJakartaFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
  });
  const systemScheme = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>(() => readSavedMode() ?? initialMode);

  const scheme = resolveColorScheme(mode, systemScheme);
  const theme = scheme === 'dark' ? darkTheme : lightTheme;

  const setMode = useCallback((next: ThemeMode) => {
    setModeState(next);
    try {
      Storage.setItemSync(MODE_KEY, next);
    } catch {
      // The choice still applies for this session if saving fails.
    }
  }, []);

  // Fade between palettes instead of snapping: blend every colour a little each frame.
  const [shownColors, setShownColors] = useState(theme.colors);
  const shownRef = useRef(theme.colors);
  useEffect(() => {
    const from = shownRef.current;
    const to = theme.colors;
    if (from === to) return undefined;
    const startedAt = Date.now();
    let frame = requestAnimationFrame(function step() {
      const t = Math.min(1, (Date.now() - startedAt) / FADE_MS);
      const next = t >= 1 ? to : blendColors(from, to, easeInOut(t));
      shownRef.current = next;
      setShownColors(next);
      if (t < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [theme.colors]);

  const value = useMemo<ThemeContextValue>(
    () => ({ ...theme, colors: shownColors, mode, setMode }),
    [theme, shownColors, mode, setMode],
  );

  if (!newsreaderLoaded || !jakartaLoaded) return null;

  return (
    <ThemeContext.Provider value={value}>
      <StatusBar style={theme.isDark ? 'light' : 'dark'} />
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const value = useContext(ThemeContext);
  if (!value) {
    throw new Error('useTheme() must be used inside a ThemeProvider.');
  }
  return value;
}
