import { useCallback, useEffect, useState } from 'react';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { IS_ANDROID } from '../../config/platform';
import { api } from '../../lib/api/client';

export type ThemePreference = 'system' | 'light' | 'dark';
export type ResolvedTheme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'academic-assistant.theme';

const DARK_QUERY = '(prefers-color-scheme: dark)';
const PREFERENCES: readonly ThemePreference[] = ['system', 'light', 'dark'];

const resolvedThemeListeners = new Set<(theme: ResolvedTheme) => void>();

function isThemePreference(value: string | null): value is ThemePreference {
  return PREFERENCES.includes(value as ThemePreference);
}

export function readThemePreference(): ThemePreference {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    return isThemePreference(stored) ? stored : 'system';
  } catch {
    return 'system';
  }
}

function writeThemePreference(preference: ThemePreference) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, preference);
  } catch {
    // Storage unavailable: the preference just won't persist.
  }
}

export function resolveTheme(preference: ThemePreference, systemDark: boolean): ResolvedTheme {
  if (preference === 'system') return systemDark ? 'dark' : 'light';
  return preference;
}

export function systemPrefersDark(): boolean {
  return window.matchMedia(DARK_QUERY).matches;
}

/** Sets the theme on the document root and tells `onResolvedThemeChange` subscribers. */
export function applyTheme(theme: ResolvedTheme): void {
  document.documentElement.dataset.theme = theme;
  resolvedThemeListeners.forEach((listener) => listener(theme));
}

/** Subscribes to every applied theme. Returns the unsubscribe function. */
export function onResolvedThemeChange(callback: (theme: ResolvedTheme) => void): () => void {
  resolvedThemeListeners.add(callback);
  return () => {
    resolvedThemeListeners.delete(callback);
  };
}

function syncWindowTheme(preference: ThemePreference) {
  try {
    getCurrentWindow()
      .setTheme(preference === 'system' ? null : preference)
      .catch(() => {});
  } catch {
    // Not running inside Tauri (browser dev, tests): there is no window to theme.
  }
}

export interface UseTheme {
  preference: ThemePreference;
  resolved: ResolvedTheme;
  setPreference: (preference: ThemePreference) => void;
}

/**
 * The theme preference (`system`, `light` or `dark`, kept in `localStorage`), the theme it resolves
 * to, and the side effects that follow: the `data-theme` attribute, live reaction to the system
 * setting while on `system`, and the native chrome: the window title bar on desktop, the system bars on Android.
 */
export function useTheme(): UseTheme {
  const [preference, setPreferenceState] = useState(readThemePreference);
  const [systemDark, setSystemDark] = useState(systemPrefersDark);
  const resolved = resolveTheme(preference, systemDark);

  useEffect(() => {
    const query = window.matchMedia(DARK_QUERY);
    const onChange = (event: MediaQueryListEvent) => setSystemDark(event.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    applyTheme(resolved);
  }, [resolved]);

  useEffect(() => {
    if (!IS_ANDROID) syncWindowTheme(preference);
  }, [preference]);

  useEffect(() => {
    if (IS_ANDROID) api.androidSetSystemBars(resolved === 'dark').catch(() => {});
  }, [resolved]);

  const setPreference = useCallback((next: ThemePreference) => {
    setPreferenceState(next);
    writeThemePreference(next);
  }, []);

  return { preference, resolved, setPreference };
}
